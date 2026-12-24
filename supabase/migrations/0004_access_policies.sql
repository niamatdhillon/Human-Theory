-- Row Level Security. Every table is closed first, then opened deliberately.
-- `anon` receives published output only.

do $$ declare t text; begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

revoke all on all tables in schema public from anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
revoke insert, update, delete on audit_logs, roles, permissions, role_permissions from authenticated;
revoke insert on enquiries from authenticated;
revoke insert, update, delete on listed_studies from authenticated;
grant select on publications, case_studies, listed_studies to anon;
-- Functions are executable by PUBLIC by default; close that, then open to roles.
revoke execute on all functions in schema app from public;
grant execute on function app.has_permission(text), app.is_staff(), app.in_organisation(uuid),
  app.can_view_project(uuid), app.can_edit_project(uuid), app.project_organisation(uuid),
  app.can_view_study(uuid), app.can_edit_study(uuid) to authenticated;

-- Identity
create policy read on profiles for select to authenticated using (id = auth.uid() or app.is_staff());
create policy edit on profiles for update to authenticated
  using (id = auth.uid() or app.has_permission('team.manage'))
  with check (id = auth.uid() or app.has_permission('team.manage'));
create policy read on roles for select to authenticated using (true);
create policy read on permissions for select to authenticated using (app.is_staff());
create policy read on role_permissions for select to authenticated using (app.is_staff());
create policy read on user_roles for select to authenticated using (profile_id = auth.uid() or app.is_staff());
create policy manage on user_roles for all to authenticated
  using (app.has_permission('roles.manage')) with check (app.has_permission('roles.manage'));
create policy read on team_members for select to authenticated using (app.is_staff());
create policy manage on team_members for all to authenticated
  using (app.has_permission('team.manage')) with check (app.has_permission('team.manage'));

-- A person may edit their own name, but not reactivate their own account.
create function app.guard_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is not null and new.is_active is distinct from old.is_active
     and not app.has_permission('team.manage') then
    raise exception 'changing account status requires team.manage' using errcode = '42501';
  end if;
  return new;
end $$;
create trigger guard_profile before update on profiles for each row execute function app.guard_profile();

-- Organisations and clients
create policy read on organisations for select to authenticated
  using (app.has_permission('clients.read') or app.has_permission('partnerships.manage') or app.in_organisation(id));
create policy manage on organisations for all to authenticated
  using (app.has_permission('clients.write') or app.has_permission('partnerships.manage'))
  with check (app.has_permission('clients.write') or app.has_permission('partnerships.manage'));
create policy read on organisation_members for select to authenticated
  using (profile_id = auth.uid() or app.has_permission('clients.read'));
create policy manage on organisation_members for all to authenticated
  using (app.has_permission('clients.write')) with check (app.has_permission('clients.write'));
create policy read on clients for select to authenticated using (app.has_permission('clients.read'));
create policy manage on clients for all to authenticated
  using (app.has_permission('clients.write')) with check (app.has_permission('clients.write'));
create policy manage on partnerships for all to authenticated
  using (app.has_permission('partnerships.manage')) with check (app.has_permission('partnerships.manage'));
create policy read on contacts for select to authenticated using (app.has_permission('clients.read'));
create policy manage on contacts for all to authenticated
  using (app.has_permission('clients.write')) with check (app.has_permission('clients.write'));
create policy read on interactions for select to authenticated using (app.has_permission('clients.read'));
create policy manage on interactions for all to authenticated
  using (app.has_permission('clients.write')) with check (app.has_permission('clients.write'));
create policy read on enquiries for select to authenticated using (app.has_permission('enquiries.manage'));
create policy triage on enquiries for update to authenticated
  using (app.has_permission('enquiries.manage')) with check (app.has_permission('enquiries.manage'));
create policy remove on enquiries for delete to authenticated using (app.has_permission('enquiries.manage'));

-- Projects. A client sees only its own organisation's projects.
create policy read on projects for select to authenticated using (
  app.can_view_project(id)
  or (app.is_staff() and (owner_id = auth.uid() or created_by = auth.uid()))
  or app.in_organisation(app.project_organisation(id)));
create policy add on projects for insert to authenticated with check (app.has_permission('projects.create'));
create policy edit on projects for update to authenticated
  using (app.can_edit_project(id)) with check (app.can_edit_project(id));
create policy remove on projects for delete to authenticated using (app.has_permission('projects.write_all'));

create policy read on project_members for select to authenticated using (app.can_view_project(project_id));
create policy manage on project_members for all to authenticated
  using (app.can_edit_project(project_id)) with check (app.can_edit_project(project_id));
create policy read on milestones for select to authenticated
  using (app.can_view_project(project_id) or app.in_organisation(app.project_organisation(project_id)));
create policy manage on milestones for all to authenticated
  using (app.can_edit_project(project_id)) with check (app.can_edit_project(project_id));

create policy read on tasks for select to authenticated using (app.can_view_project(project_id));
create policy manage on tasks for all to authenticated
  using (app.can_edit_project(project_id)) with check (app.can_edit_project(project_id));
create policy progress on tasks for update to authenticated
  using (assignee_id = auth.uid() and app.can_view_project(project_id))
  with check (assignee_id = auth.uid() and app.can_view_project(project_id));
create policy read on task_dependencies for select to authenticated
  using (exists (select 1 from tasks t where t.id = task_id));
create policy manage on task_dependencies for all to authenticated
  using (exists (select 1 from tasks t where t.id = task_id and app.can_edit_project(t.project_id)))
  with check (
    exists (select 1 from tasks t where t.id = task_id and app.can_edit_project(t.project_id))
    and exists (select 1 from tasks t where t.id = depends_on_id));
create policy read on task_comments for select to authenticated
  using (exists (select 1 from tasks t where t.id = task_id));
create policy add on task_comments for insert to authenticated
  with check (author_id = auth.uid() and exists (select 1 from tasks t where t.id = task_id));
create policy remove on task_comments for delete to authenticated using (author_id = auth.uid());

create policy read on financial_records for select to authenticated using (app.has_permission('finance.read'));
create policy manage on financial_records for all to authenticated
  using (app.has_permission('finance.write')) with check (app.has_permission('finance.write'));

create policy read on notifications for select to authenticated using (profile_id = auth.uid());
create policy mark on notifications for update to authenticated
  using (profile_id = auth.uid()) with check (profile_id = auth.uid());
create policy remove on notifications for delete to authenticated using (profile_id = auth.uid());
create policy read on audit_logs for select to authenticated using (app.has_permission('audit.read'));

-- Research. Clients have no path to any of these tables.
create policy read on research_studies for select to authenticated
  using (app.can_view_study(id) or (app.is_staff() and lead_id = auth.uid()));
create policy add on research_studies for insert to authenticated with check (app.has_permission('research.create'));
create policy edit on research_studies for update to authenticated
  using (app.can_edit_study(id)) with check (app.can_edit_study(id));
create policy remove on research_studies for delete to authenticated using (app.has_permission('research.write_all'));

do $$ declare t text; begin
  foreach t in array array['study_members','research_questions','surveys','participants','datasets'] loop
    execute format('create policy read on %I for select to authenticated using (app.can_view_study(study_id))', t);
    execute format('create policy manage on %I for all to authenticated using (app.can_edit_study(study_id)) with check (app.can_edit_study(study_id))', t);
  end loop;
end $$;

create policy read on survey_questions for select to authenticated
  using (exists (select 1 from surveys s where s.id = survey_id));
create policy manage on survey_questions for all to authenticated
  using (exists (select 1 from surveys s where s.id = survey_id and app.can_edit_study(s.study_id)))
  with check (exists (select 1 from surveys s where s.id = survey_id and app.can_edit_study(s.study_id)));
create policy read on consent_records for select to authenticated
  using (exists (select 1 from participants p where p.id = participant_id));
create policy withdraw on consent_records for update to authenticated
  using (exists (select 1 from participants p where p.id = participant_id and app.can_edit_study(p.study_id)));
-- Answers are collected by the server and can be erased, but never edited by staff.
create policy read on responses for select to authenticated
  using (exists (select 1 from surveys s where s.id = survey_id));
create policy remove on responses for delete to authenticated
  using (exists (select 1 from surveys s where s.id = survey_id and app.can_edit_study(s.study_id)));
create policy read on response_answers for select to authenticated
  using (exists (select 1 from responses r where r.id = response_id));

create policy read on dataset_versions for select to authenticated
  using (exists (select 1 from datasets d where d.id = dataset_id));
create policy add on dataset_versions for insert to authenticated
  with check (exists (select 1 from datasets d where d.id = dataset_id and app.can_edit_study(d.study_id)));
create policy read on analyses for select to authenticated
  using (exists (select 1 from dataset_versions v where v.id = dataset_version_id));
create policy add on analyses for insert to authenticated
  with check (status = 'queued' and exists (select 1 from dataset_versions v where v.id = dataset_version_id));
create policy read on analysis_results for select to authenticated
  using (exists (select 1 from analyses a where a.id = analysis_id));

-- Reports: staff on the project, or the client once released.
create policy read on reports for select to authenticated using (
  app.can_view_project(project_id)
  or (status = 'released' and app.in_organisation(app.project_organisation(project_id))));
create policy add on reports for insert to authenticated with check (app.can_edit_project(project_id));
create policy edit on reports for update to authenticated
  using (app.can_edit_project(project_id)) with check (app.can_edit_project(project_id));
create policy remove on reports for delete to authenticated
  using (status <> 'released' and app.can_edit_project(project_id));

create policy published on publications for select to anon, authenticated
  using (status = 'published' and published_at <= now());
create policy manage on publications for all to authenticated
  using (app.has_permission('publications.manage')) with check (app.has_permission('publications.manage'));
create policy published on case_studies for select to anon, authenticated
  using (status = 'published' and published_at <= now());
create policy manage on case_studies for all to authenticated
  using (app.has_permission('publications.manage')) with check (app.has_permission('publications.manage'));

create policy read on documents for select to authenticated using (
  app.can_view_project(project_id) or app.can_view_study(study_id)
  or (client_visible and app.in_organisation(app.project_organisation(project_id))));
create policy manage on documents for all to authenticated
  using (app.can_edit_project(project_id) or app.can_edit_study(study_id))
  with check (app.can_edit_project(project_id) or app.can_edit_study(study_id));
