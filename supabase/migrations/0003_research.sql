-- Research: studies, surveys, consent, responses, datasets, analyses, output.

create type study_status as enum ('draft', 'recruiting', 'collecting', 'analysing', 'completed', 'abandoned');

create table research_studies (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references projects (id) on delete restrict, -- null = independent research
  title text not null check (char_length(title) between 1 and 300),
  vertical vertical not null,
  objectives text,
  target_population text,
  sampling_method text,
  methodology text,
  status study_status not null default 'draft',
  lead_id uuid references profiles (id) on delete set null default auth.uid(),
  ethics_status text not null default 'not_submitted'
    check (ethics_status in ('not_submitted', 'submitted', 'approved', 'exempt', 'rejected')),
  ethics_body text,
  ethics_reference text,
  retention_until date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- "Approved" cannot be stored without saying who approved it and how to check.
  constraint ethics_needs_evidence check (
    ethics_status not in ('approved', 'exempt') or (ethics_body is not null and ethics_reference is not null))
);
create index research_studies_status_idx on research_studies (status);

create table study_members (
  study_id uuid not null references research_studies (id) on delete cascade,
  profile_id uuid not null references profiles (id) on delete cascade,
  can_edit boolean not null default false,
  primary key (study_id, profile_id)
);
create index study_members_profile_idx on study_members (profile_id);

create table research_questions (
  id uuid primary key default gen_random_uuid(),
  study_id uuid not null references research_studies (id) on delete cascade,
  position int not null,
  question text not null,
  hypothesis text,
  unique (study_id, position)
);

create table surveys (
  id uuid primary key default gen_random_uuid(),
  study_id uuid not null references research_studies (id) on delete cascade,
  title text not null,
  slug text not null unique check (slug ~ '^[a-z0-9-]{8,80}$'),
  participant_information text not null default '',
  consent_statement text not null default '',
  consent_version int not null default 1,
  status text not null default 'draft' check (status in ('draft', 'published', 'closed', 'archived')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint publish_needs_consent check (
    status = 'draft' or (participant_information <> '' and consent_statement <> ''))
);
create index surveys_study_idx on surveys (study_id);

create table survey_questions (
  id uuid primary key default gen_random_uuid(),
  survey_id uuid not null references surveys (id) on delete cascade,
  position int not null,
  kind text not null check (kind in ('single', 'multi', 'likert', 'rating', 'short_text', 'long_text', 'demographic')),
  prompt text not null,
  options jsonb not null default '[]',
  is_required boolean not null default false,
  -- { "question_id": uuid, "equals": value }; evaluated on the server as well
  show_if jsonb,
  unique (survey_id, position) deferrable initially deferred
);

-- Pseudonymous on purpose: no name, email or phone column exists here.
create table participants (
  id uuid primary key default gen_random_uuid(),
  study_id uuid not null references research_studies (id) on delete cascade,
  code text not null default upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)),
  recruitment_source text,
  status text not null default 'enrolled' check (status in ('enrolled', 'completed', 'withdrawn')),
  withdrawn_at timestamptz,
  created_at timestamptz not null default now(),
  unique (study_id, code),
  check ((status = 'withdrawn') = (withdrawn_at is not null))
);

create table consent_records (
  id uuid primary key default gen_random_uuid(),
  participant_id uuid not null references participants (id) on delete cascade,
  survey_id uuid references surveys (id) on delete set null,
  consent_version int not null,
  statement text not null, -- the exact words agreed to
  granted_at timestamptz not null default now(),
  withdrawn_at timestamptz
);
create index consent_records_participant_idx on consent_records (participant_id);

create table responses (
  id uuid primary key default gen_random_uuid(),
  survey_id uuid not null references surveys (id) on delete cascade,
  participant_id uuid not null references participants (id) on delete cascade,
  submitted_at timestamptz not null default now(),
  unique (survey_id, participant_id)
);

create table response_answers (
  response_id uuid not null references responses (id) on delete cascade,
  question_id uuid not null references survey_questions (id) on delete restrict,
  value jsonb not null,
  primary key (response_id, question_id)
);
create index response_answers_question_idx on response_answers (question_id);

create table datasets (
  id uuid primary key default gen_random_uuid(),
  study_id uuid not null references research_studies (id) on delete cascade,
  name text not null,
  source text not null check (source in ('survey', 'csv', 'xlsx')),
  created_at timestamptz not null default now()
);
create index datasets_study_idx on datasets (study_id);

-- Versions are append-only. Cleaning creates a child; the source never changes.
create table dataset_versions (
  id uuid primary key default gen_random_uuid(),
  dataset_id uuid not null references datasets (id) on delete cascade,
  parent_id uuid references dataset_versions (id) on delete restrict,
  version int not null,
  kind text not null check (kind in ('source', 'cleaned')),
  storage_path text not null,
  sha256 char(64) not null,
  row_count int not null check (row_count >= 0),
  columns jsonb not null,
  cleaning_steps jsonb not null default '[]',
  created_by uuid references profiles (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  unique (dataset_id, version),
  check ((kind = 'source') = (parent_id is null))
);
create function app.block_update() returns trigger language plpgsql as $$
begin raise exception '% rows are immutable', tg_table_name; end $$;
create trigger immutable before update of dataset_id, parent_id, version, kind, storage_path, sha256, row_count, columns, cleaning_steps
  on dataset_versions for each row execute function app.block_update();

create table analyses (
  id uuid primary key default gen_random_uuid(),
  dataset_version_id uuid not null references dataset_versions (id) on delete restrict,
  method text not null,
  parameters jsonb not null default '{}',
  engine_version text not null,
  status text not null default 'queued' check (status in ('queued', 'running', 'succeeded', 'failed')),
  error text,
  created_by uuid references profiles (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  finished_at timestamptz
);
create index analyses_version_idx on analyses (dataset_version_id);

create table analysis_results (
  id uuid primary key default gen_random_uuid(),
  analysis_id uuid not null references analyses (id) on delete cascade,
  label text not null,
  sample_size int not null check (sample_size >= 0),
  missing_count int not null check (missing_count >= 0),
  result jsonb not null,
  limitations text[] not null default '{}'
);
create index analysis_results_analysis_idx on analysis_results (analysis_id);

create table reports (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects (id) on delete restrict,
  study_id uuid references research_studies (id) on delete set null,
  title text not null,
  -- ordered [{ "type": "observation|interpretation|recommendation|...", "body", "result_ids": [] }]
  sections jsonb not null default '[]',
  status text not null default 'draft' check (status in ('draft', 'in_review', 'released')),
  released_at timestamptz,
  released_by uuid references profiles (id) on delete set null,
  created_by uuid references profiles (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((status = 'released') = (released_at is not null))
);
create index reports_project_idx on reports (project_id);

create table publications (
  id uuid primary key default gen_random_uuid(),
  study_id uuid references research_studies (id) on delete set null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  kind text not null check (kind in ('article', 'paper', 'industry_report', 'data_story', 'summary')),
  vertical vertical,
  title text not null,
  standfirst text not null default '',
  body text not null default '',
  authors text[] not null default '{}',
  sample_size int check (sample_size > 0),
  method text,
  limitations text,
  status text not null default 'draft' check (status in ('draft', 'published', 'withdrawn')),
  published_at timestamptz,
  search tsvector generated always as (
    setweight(to_tsvector('english', title), 'A') ||
    setweight(to_tsvector('english', standfirst), 'B') ||
    setweight(to_tsvector('english', body), 'C')) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (status <> 'published' or published_at is not null),
  -- Original research cannot be published without its method and limits.
  constraint research_needs_method check (
    status <> 'published' or kind not in ('paper', 'industry_report') or (method is not null and limitations is not null))
);
create index publications_search_idx on publications using gin (search);
create index publications_published_idx on publications (published_at desc) where status = 'published';

create table case_studies (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references projects (id) on delete restrict,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  client_label text not null, -- real name or an anonymised description
  vertical vertical not null,
  title text not null,
  problem text not null,
  approach text not null,
  methodology text not null,
  findings text not null,
  recommendations text not null,
  outcomes text,
  outcomes_evidence text,
  client_approved_at timestamptz,
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint publish_needs_approval check (
    status = 'draft' or (client_approved_at is not null and published_at is not null)),
  constraint outcomes_need_evidence check (outcomes is null or outcomes_evidence is not null)
);

create table documents (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references projects (id) on delete cascade,
  study_id uuid references research_studies (id) on delete cascade,
  supersedes_id uuid references documents (id) on delete set null,
  name text not null,
  category text not null default 'general',
  storage_path text not null unique,
  mime_type text not null check (mime_type in (
    'application/pdf', 'text/csv', 'image/png', 'image/jpeg',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation')),
  size_bytes bigint not null check (size_bytes between 1 and 26214400), -- 25 MB
  client_visible boolean not null default false,
  uploaded_by uuid references profiles (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  check (num_nonnulls(project_id, study_id) = 1),
  check (not client_visible or project_id is not null)
);
create index documents_project_idx on documents (project_id);
create index documents_study_idx on documents (study_id);

create function app.can_view_study(target uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select app.has_permission('research.read_all') or (app.is_staff() and exists (
    select 1 from public.research_studies s
    where s.id = target and (s.lead_id = auth.uid() or exists (
      select 1 from public.study_members m where m.study_id = s.id and m.profile_id = auth.uid()))
  ))
$$;

create function app.can_edit_study(target uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select app.has_permission('research.write_all') or (app.is_staff() and exists (
    select 1 from public.research_studies s
    where s.id = target and (s.lead_id = auth.uid() or exists (
      select 1 from public.study_members m
      where m.study_id = s.id and m.profile_id = auth.uid() and m.can_edit))
  ))
$$;

-- An ethics decision is recorded by someone with that authority, not by
-- whoever happens to be able to edit the study.
create function app.guard_ethics() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then return new; end if; -- migrations and server jobs
  if new.ethics_status in ('approved', 'exempt', 'rejected')
     and (tg_op = 'INSERT' or (new.ethics_status, new.ethics_body, new.ethics_reference)
          is distinct from (old.ethics_status, old.ethics_body, old.ethics_reference))
     and not app.has_permission('ethics.record') then
    raise exception 'recording an ethics decision requires ethics.record' using errcode = '42501';
  end if;
  return new;
end $$;
create trigger guard_ethics before insert or update on research_studies
  for each row execute function app.guard_ethics();

create function app.guard_release() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then return new; end if;
  if (new.status = 'released' or (tg_op = 'UPDATE' and old.status = 'released'))
     and not app.has_permission('reports.release') then
    raise exception 'releasing or changing a released report requires reports.release' using errcode = '42501';
  end if;
  return new;
end $$;
create trigger guard_release before insert or update on reports
  for each row execute function app.guard_release();

do $$ declare t text; begin
  foreach t in array array['research_studies','surveys','reports','publications','case_studies'] loop
    execute format('create trigger touch before update on %I for each row execute function app.touch_updated_at()', t);
  end loop;
  foreach t in array array['research_studies','surveys','participants','consent_records','datasets','dataset_versions','analyses','reports','publications','case_studies','documents'] loop
    execute format('create trigger audit after insert or update or delete on %I for each row execute function app.audit()', t);
  end loop;
end $$;

-- Studies a visitor may see. Off by default; exposes only what is written for
-- the public, plus the ethics status so it can never be glossed over.
alter table research_studies
  add column is_listed boolean not null default false,
  add column public_summary text,
  add constraint listing_needs_summary check (not is_listed or public_summary is not null);
create view listed_studies with (security_barrier) as
  select id, title, vertical, status, public_summary, ethics_status, ethics_body, ethics_reference
  from research_studies where is_listed and status in ('recruiting', 'collecting', 'analysing');
