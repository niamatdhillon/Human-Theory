-- Foundation: identity, organisations, roles and permission helpers.
-- `users` in the brief is Supabase's auth.users; profiles extends it 1:1.

create schema if not exists app;
grant usage on schema app to anon, authenticated;

create type vertical as enum ('people', 'research', 'brand');

create function app.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

create table profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 160),
  job_title text check (char_length(job_title) <= 160),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table roles (
  key text primary key,
  name text not null,
  is_staff boolean not null default true
);

create table permissions (
  key text primary key,
  description text not null
);

create table role_permissions (
  role_key text not null references roles (key) on delete cascade,
  permission_key text not null references permissions (key) on delete cascade,
  primary key (role_key, permission_key)
);

create table user_roles (
  profile_id uuid not null references profiles (id) on delete cascade,
  role_key text not null references roles (key) on delete restrict,
  granted_by uuid references profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  primary key (profile_id, role_key)
);

-- Department and function for staff. Existence here grants nothing.
create table team_members (
  profile_id uuid primary key references profiles (id) on delete cascade,
  department text,
  function text,
  joined_on date,
  left_on date check (left_on is null or joined_on is null or left_on >= joined_on)
);

create table organisations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 200),
  website text,
  industry text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Links a client login to the organisation whose released work it may see.
create table organisation_members (
  organisation_id uuid not null references organisations (id) on delete cascade,
  profile_id uuid not null references profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (organisation_id, profile_id)
);
create index organisation_members_profile_idx on organisation_members (profile_id);

create table audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid,
  action text not null,
  table_name text not null,
  record_id text not null,
  changed_fields text[] not null default '{}',
  created_at timestamptz not null default now()
);
create index audit_logs_record_idx on audit_logs (table_name, record_id, created_at desc);

-- Permission helpers -------------------------------------------------------
-- SECURITY DEFINER so policies can consult role tables without recursing
-- through those tables' own policies. search_path is pinned.

create function app.has_permission(wanted text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1
    from public.user_roles ur
    join public.role_permissions rp on rp.role_key = ur.role_key
    join public.profiles p on p.id = ur.profile_id
    where ur.profile_id = auth.uid() and p.is_active and rp.permission_key = wanted
  )
$$;

create function app.is_staff() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1
    from public.user_roles ur
    join public.roles r on r.key = ur.role_key
    join public.profiles p on p.id = ur.profile_id
    where ur.profile_id = auth.uid() and p.is_active and r.is_staff
  )
$$;

create function app.in_organisation(org uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1
    from public.organisation_members m
    join public.profiles p on p.id = m.profile_id
    where m.organisation_id = org and m.profile_id = auth.uid() and p.is_active
  )
$$;

-- Records which fields changed, never their values: the log must not become a
-- second copy of personal or commercial data.
create function app.audit() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  old_row jsonb := case when tg_op = 'INSERT' then '{}'::jsonb else to_jsonb(old) end;
  new_row jsonb := case when tg_op = 'DELETE' then '{}'::jsonb else to_jsonb(new) end;
  any_row jsonb := case when tg_op = 'DELETE' then old_row else new_row end;
  fields text[] := '{}';
begin
  if tg_op = 'UPDATE' then
    select coalesce(array_agg(n.key order by n.key), '{}') into fields
    from jsonb_each(new_row) n
    where n.value is distinct from old_row -> n.key and n.key <> 'updated_at';
    if fields = '{}' then return null; end if;
  end if;
  insert into public.audit_logs (actor_id, action, table_name, record_id, changed_fields)
  values (
    auth.uid(), lower(tg_op), tg_table_name,
    coalesce(any_row ->> 'id', concat_ws(':', any_row ->> 'profile_id', any_row ->> 'role_key', any_row ->> 'organisation_id')),
    fields
  );
  return null;
end $$;

-- Every new login gets a profile and no roles: access is granted, never assumed.
create function app.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, left(coalesce(new.raw_user_meta_data ->> 'full_name', ''), 160));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function app.handle_new_user();

-- Seeded reference data ----------------------------------------------------
insert into roles (key, name, is_staff) values
  ('super_admin', 'Super Administrator', true),
  ('ceo', 'Co-Founder / CEO', true),
  ('coo', 'Co-Founder / COO', true),
  ('research_lead', 'Research Lead', true),
  ('analyst', 'Analyst', true),
  ('project_manager', 'Project Manager', true),
  ('client', 'Client', false);

insert into permissions (key, description) values
  ('roles.manage', 'Grant and revoke roles'),
  ('team.manage', 'Edit team profiles and allocations'),
  ('clients.read', 'See all client records'),
  ('clients.write', 'Create, edit and archive clients'),
  ('enquiries.manage', 'Read and triage website enquiries'),
  ('projects.read_all', 'See every project'),
  ('projects.create', 'Create projects'),
  ('projects.write_all', 'Edit every project'),
  ('finance.read', 'See financial records'),
  ('finance.write', 'Edit financial records'),
  ('partnerships.manage', 'Manage partnerships'),
  ('research.read_all', 'See every study'),
  ('research.create', 'Create studies'),
  ('research.write_all', 'Edit every study'),
  ('ethics.record', 'Record an ethics decision against a study'),
  ('reports.release', 'Release a report to a client'),
  ('publications.manage', 'Publish insights and case studies'),
  ('audit.read', 'Read the audit log');

insert into role_permissions (role_key, permission_key)
  select 'super_admin', key from permissions;
insert into role_permissions (role_key, permission_key)
  select 'ceo', key from permissions where key not in ('roles.manage', 'research.write_all', 'ethics.record');
insert into role_permissions (role_key, permission_key)
  select 'coo', key from permissions where key not in ('roles.manage', 'finance.write');
insert into role_permissions (role_key, permission_key) values
  ('research_lead', 'research.create'),
  ('research_lead', 'publications.manage'),
  ('project_manager', 'clients.read');

create trigger touch before update on profiles for each row execute function app.touch_updated_at();
create trigger touch before update on organisations for each row execute function app.touch_updated_at();
create trigger audit after insert or update or delete on user_roles for each row execute function app.audit();
create trigger audit after insert or update or delete on organisation_members for each row execute function app.audit();
create trigger audit after update on profiles for each row execute function app.audit();
