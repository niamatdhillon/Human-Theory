-- Operations: clients, projects, tasks, finance, partnerships, documents.

create type client_status as enum ('prospect', 'active', 'paused', 'archived');
create type project_status as enum ('proposed', 'active', 'on_hold', 'completed', 'cancelled');
create type task_status as enum ('todo', 'in_progress', 'blocked', 'done');
create type priority as enum ('low', 'normal', 'high', 'urgent');

create table clients (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null unique references organisations (id) on delete restrict,
  status client_status not null default 'prospect',
  owner_id uuid references profiles (id) on delete set null,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table partnerships (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references organisations (id) on delete restrict,
  kind text not null check (kind in ('academic', 'research', 'commercial', 'community', 'other')),
  status text not null default 'exploring' check (status in ('exploring', 'active', 'paused', 'ended')),
  owner_id uuid references profiles (id) on delete set null,
  follow_up_on date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Shared by clients and partnerships: both hang off an organisation.
create table contacts (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references organisations (id) on delete cascade,
  full_name text not null,
  job_title text,
  email text,
  phone text,
  created_at timestamptz not null default now()
);
create index contacts_organisation_idx on contacts (organisation_id);

create table interactions (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references organisations (id) on delete cascade,
  kind text not null check (kind in ('meeting', 'call', 'email', 'note')),
  summary text not null,
  occurred_at timestamptz not null default now(),
  author_id uuid references profiles (id) on delete set null default auth.uid()
);
create index interactions_organisation_idx on interactions (organisation_id, occurred_at desc);

create table projects (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references clients (id) on delete restrict, -- null = internal work
  name text not null check (char_length(name) between 1 and 200),
  summary text,
  vertical vertical not null,
  status project_status not null default 'proposed',
  owner_id uuid references profiles (id) on delete set null,
  starts_on date,
  due_on date check (due_on is null or starts_on is null or due_on >= starts_on),
  created_by uuid references profiles (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index projects_client_idx on projects (client_id);
create index projects_status_due_idx on projects (status, due_on);

create table project_members (
  project_id uuid not null references projects (id) on delete cascade,
  profile_id uuid not null references profiles (id) on delete cascade,
  can_edit boolean not null default false,
  primary key (project_id, profile_id)
);
create index project_members_profile_idx on project_members (profile_id);

create table milestones (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects (id) on delete cascade,
  name text not null,
  due_on date,
  completed_at timestamptz
);
create index milestones_project_idx on milestones (project_id);

create table tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects (id) on delete cascade,
  milestone_id uuid references milestones (id) on delete set null,
  title text not null check (char_length(title) between 1 and 300),
  detail text,
  status task_status not null default 'todo',
  priority priority not null default 'normal',
  assignee_id uuid references profiles (id) on delete set null,
  due_on date,
  created_by uuid references profiles (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index tasks_project_status_idx on tasks (project_id, status);
create index tasks_assignee_idx on tasks (assignee_id) where status <> 'done';

create table task_dependencies (
  task_id uuid not null references tasks (id) on delete cascade,
  depends_on_id uuid not null references tasks (id) on delete cascade,
  primary key (task_id, depends_on_id),
  check (task_id <> depends_on_id)
);

create table task_comments (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references tasks (id) on delete cascade,
  author_id uuid references profiles (id) on delete set null default auth.uid(),
  body text not null check (char_length(body) between 1 and 5000),
  created_at timestamptz not null default now()
);
create index task_comments_task_idx on task_comments (task_id, created_at);

-- `nature` keeps plans and forecasts from ever being summed with real money.
create table financial_records (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references projects (id) on delete restrict,
  nature text not null check (nature in ('actual', 'budget', 'forecast')),
  direction text not null check (direction in ('revenue', 'expense')),
  category text not null,
  description text,
  amount_minor bigint not null check (amount_minor > 0), -- paise, never floats
  currency char(3) not null default 'INR' check (currency ~ '^[A-Z]{3}$'),
  occurred_on date not null,
  invoice_ref text,
  payment_status text check (payment_status in ('unbilled', 'billed', 'paid', 'overdue')),
  created_by uuid references profiles (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (payment_status is null or nature = 'actual')
);
create index financial_records_project_idx on financial_records (project_id, nature);
create index financial_records_date_idx on financial_records (occurred_on);

create table notifications (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references profiles (id) on delete cascade,
  title text not null,
  href text check (href is null or href ~ '^/[^/]'), -- internal links only
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index notifications_unread_idx on notifications (profile_id, created_at desc) where read_at is null;

-- Website enquiries. Written only by the server; never through the Data API.
create table enquiries (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('general', 'consulting', 'research', 'collaboration')),
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (char_length(email) between 3 and 254),
  organisation text check (char_length(organisation) <= 200),
  vertical vertical,
  message text not null check (char_length(message) between 10 and 5000),
  consented_at timestamptz not null,
  sender_hash text not null, -- keyed hash of the IP, used only for rate limiting
  status text not null default 'new' check (status in ('new', 'in_review', 'answered', 'spam')),
  created_at timestamptz not null default now()
);
create index enquiries_status_idx on enquiries (status, created_at desc);
create index enquiries_sender_idx on enquiries (sender_hash, created_at desc);

create function app.can_view_project(target uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select app.has_permission('projects.read_all') or (app.is_staff() and exists (
    select 1 from public.projects p
    where p.id = target and (p.owner_id = auth.uid() or exists (
      select 1 from public.project_members m where m.project_id = p.id and m.profile_id = auth.uid()))
  ))
$$;

create function app.can_edit_project(target uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select app.has_permission('projects.write_all') or (app.is_staff() and exists (
    select 1 from public.projects p
    where p.id = target and (p.owner_id = auth.uid() or exists (
      select 1 from public.project_members m
      where m.project_id = p.id and m.profile_id = auth.uid() and m.can_edit))
  ))
$$;

create function app.project_organisation(target uuid) returns uuid
language sql stable security definer set search_path = '' as $$
  select c.organisation_id from public.projects p
  join public.clients c on c.id = p.client_id where p.id = target
$$;

do $$ declare t text; begin
  foreach t in array array['clients','partnerships','projects','tasks','financial_records'] loop
    execute format('create trigger touch before update on %I for each row execute function app.touch_updated_at()', t);
  end loop;
  foreach t in array array['clients','partnerships','projects','tasks','financial_records','contacts'] loop
    execute format('create trigger audit after insert or update or delete on %I for each row execute function app.audit()', t);
  end loop;
end $$;
