import "server-only";
import { z } from "zod";
import type { PublicationKind, Vertical } from "@/lib/publications";
import { asUser } from "./db";

export type Overview = {
  name: string; roles: string[]; isStaff: boolean; canReadEnquiries: boolean;
  metrics: { projects: number; clients: number; studies: number; reports: number; tasks: number };
  deadlines: { id: string; name: string; due_on: string }[];
  enquiries: { id: string; kind: string; name: string; organisation: string | null; message: string; created_at: Date }[];
};

/** Every figure is counted under the user's own access, so two people can
 *  rightly see different numbers. */
export const getOverview = (userId: string): Promise<Overview> =>
  asUser(userId, async (q) => {
    const [me] = await q<{ name: string; roles: string[]; staff: boolean; enq: boolean }>(
      `select full_name as name, app.is_staff() as staff, app.has_permission('enquiries.manage') as enq,
         array(select r.name from user_roles ur join roles r on r.key = ur.role_key where ur.profile_id = p.id order by r.name) as roles
       from profiles p where id = auth.uid()`);
    const [m] = await q<Overview["metrics"]>(
      `select (select count(*)::int from projects where status = 'active') as projects,
              (select count(*)::int from clients where status = 'active') as clients,
              (select count(*)::int from research_studies where status in ('recruiting','collecting','analysing')) as studies,
              (select count(*)::int from reports where status = 'released') as reports,
              (select count(*)::int from tasks where status <> 'done') as tasks`);
    const deadlines = await q<Overview["deadlines"][number]>(
      `select id, name, due_on::text from projects
       where status = 'active' and due_on >= current_date order by due_on limit 5`);
    const enquiries = await q<Overview["enquiries"][number]>(
      "select id, kind, name, organisation, message, created_at from enquiries where status = 'new' order by created_at desc limit 20");
    return {
      name: me?.name ?? "", roles: me?.roles ?? [], isStaff: me?.staff ?? false, canReadEnquiries: me?.enq ?? false,
      metrics: m ?? { projects: 0, clients: 0, studies: 0, reports: 0, tasks: 0 }, deadlines, enquiries,
    };
  });

// Lists and records for the workspace screens. Dates leave as text and money as
// numbers of paise, so both database drivers return the same shapes.
type Row = Record<string, string | null>;
const read = <T,>(userId: string, text: string, params: unknown[] = []) => asUser(userId, (q) => q<T>(text, params));
const one = async <T,>(userId: string, text: string, id: string) =>
  z.uuid().safeParse(id).success ? (await read<T>(userId, text, [id]))[0] : undefined;
const options = (rows: { id: string; name: string }[]) => Object.fromEntries(rows.map((r) => [r.id, r.name]));
const personName = (alias: string) => `coalesce(nullif(${alias}.full_name, ''), 'Unnamed account')`;
const staffWhere = "exists (select 1 from user_roles ur join roles r on r.key = ur.role_key where ur.profile_id = p.id and r.is_staff) and p.is_active";

export const staffOptions = async (userId: string) =>
  options(await read(userId, `select p.id, ${personName("p")} as name from profiles p where ${staffWhere} order by 2`));
/** People who can already open the project. Anyone else could not see a task given to them. */
export const assignableWhere = `${staffWhere} and (
  exists (select 1 from projects x where x.id = $1 and x.owner_id = p.id)
  or exists (select 1 from project_members m where m.project_id = $1 and m.profile_id = p.id)
  or exists (select 1 from user_roles ur join role_permissions rp on rp.role_key = ur.role_key where ur.profile_id = p.id and rp.permission_key = 'projects.read_all'))`;
export const assigneeOptions = async (userId: string, projectId: string) =>
  options(await read(userId, `select p.id, ${personName("p")} as name from profiles p where ${assignableWhere} order by 2`, [projectId]));
export const clientOptions = async (userId: string) =>
  options(await read(userId, "select c.id, o.name from clients c join organisations o on o.id = c.organisation_id where c.status <> 'archived' order by o.name"));
export const projectOptions = async (userId: string) => options(await read(userId, "select id, name from projects order by name"));

export type Person = { id: string; full_name: string; job_title: string | null; department: string | null; is_active: boolean; joined: string; role_keys: string | null; open_tasks: number };
export const listPeople = (userId: string) => read<Person>(userId,
  `select p.id, p.full_name, p.job_title, t.department, p.is_active, p.created_at::date::text as joined,
     (select string_agg(role_key, ',' order by role_key) from user_roles where profile_id = p.id) as role_keys,
     (select count(*)::int from tasks where assignee_id = p.id and status <> 'done') as open_tasks
   from profiles p left join team_members t on t.profile_id = p.id order by p.is_active desc, p.full_name = '', p.full_name`);
export const roleOptions = async (userId: string) => options(await read(userId, "select key as id, name from roles order by is_staff desc, name"));

export type ClientRow = { id: string; name: string; status: string; industry: string | null; owner: string | null; projects: number };
export const listClients = (userId: string) => read<ClientRow>(userId,
  `select c.id, o.name, c.status::text as status, o.industry, p.full_name as owner,
     (select count(*)::int from projects where client_id = c.id and status = 'active') as projects
   from clients c join organisations o on o.id = c.organisation_id left join profiles p on p.id = c.owner_id
   order by c.status = 'archived', o.name`);
export type ClientRecord = { id: string; organisation_id: string; name: string; website: string | null; industry: string | null; status: string; owner_id: string | null; notes: string | null };
export const getClient = (userId: string, id: string) => one<ClientRecord>(userId,
  `select c.id, c.organisation_id, o.name, o.website, o.industry, c.status::text as status, c.owner_id, c.notes
   from clients c join organisations o on o.id = c.organisation_id where c.id = $1`, id);
export type Contact = { id: string; full_name: string } & Pick<Row, "job_title" | "email" | "phone">;
export type Interaction = { id: string; kind: string; summary: string; occurred_on: string; author: string | null };
export const getClientHistory = (userId: string, organisationId: string) => asUser(userId, async (q) => ({
  contacts: await q<Contact>("select id, full_name, job_title, email, phone from contacts where organisation_id = $1 order by full_name", [organisationId]),
  interactions: await q<Interaction>(
    `select i.id, i.kind, i.summary, (i.occurred_at at time zone 'Asia/Kolkata')::date::text as occurred_on, p.full_name as author
     from interactions i left join profiles p on p.id = i.author_id where i.organisation_id = $1 order by i.occurred_at desc limit 100`, [organisationId]),
}));

export type ProjectRow = { id: string; name: string; status: string; vertical: Vertical; client: string | null; owner: string | null; due_on: string | null; open_tasks: number; late: boolean };
const projectList = `select pr.id, pr.name, pr.status::text as status, pr.vertical::text as vertical, o.name as client, p.full_name as owner, pr.due_on::text as due_on,
    coalesce(pr.due_on < current_date and pr.status in ('proposed', 'active', 'on_hold'), false) as late,
    (select count(*)::int from tasks where project_id = pr.id and status <> 'done') as open_tasks
  from projects pr left join clients c on c.id = pr.client_id left join organisations o on o.id = c.organisation_id left join profiles p on p.id = pr.owner_id`;
export const listProjects = (userId: string, clientId: string | null = null) => read<ProjectRow>(userId,
  `${projectList} where $1::uuid is null or pr.client_id = $1::uuid order by pr.status in ('completed', 'cancelled'), pr.due_on nulls last, pr.name`, [clientId]);
export type ProjectRecord = { id: string; name: string; summary: string | null; vertical: Vertical; status: string; client_id: string | null; client: string | null; owner_id: string | null; owner: string | null; starts_on: string | null; due_on: string | null; can_edit: boolean };
export const getProject = (userId: string, id: string) => one<ProjectRecord>(userId,
  `select pr.id, pr.name, pr.summary, pr.vertical::text as vertical, pr.status::text as status, pr.client_id, o.name as client, pr.owner_id, p.full_name as owner,
     pr.starts_on::text as starts_on, pr.due_on::text as due_on, app.can_edit_project(pr.id) as can_edit
   from projects pr left join clients c on c.id = pr.client_id left join organisations o on o.id = c.organisation_id left join profiles p on p.id = pr.owner_id
   where pr.id = $1`, id);
export type Milestone = { id: string; name: string; due_on: string | null; done: boolean };
export type Member = { id: string; name: string; can_edit: boolean };
export const getProjectParts = (userId: string, id: string) => asUser(userId, async (q) => ({
  milestones: await q<Milestone>("select id, name, due_on::text as due_on, completed_at is not null as done from milestones where project_id = $1 order by due_on nulls last, name", [id]),
  members: await q<Member>(`select m.profile_id as id, ${personName("p")} as name, m.can_edit from project_members m join profiles p on p.id = m.profile_id where m.project_id = $1 order by 2`, [id]),
}));

export type TaskRow = { id: string; title: string; detail: string | null; status: string; priority: string; due_on: string | null; late: boolean; project_id: string; project: string; assignee: string | null; milestone: string | null; can_edit: boolean; mine: boolean };
/** Tasks for one project, or everything the person can see. */
export const listTasks = (userId: string, f: { project?: string; mine?: boolean; done?: boolean } = {}) => read<TaskRow>(userId,
  `select t.id, t.title, t.detail, t.status::text as status, t.priority::text as priority, t.due_on::text as due_on,
     coalesce(t.due_on < current_date and t.status <> 'done', false) as late, t.project_id, pr.name as project, p.full_name as assignee, m.name as milestone,
     app.can_edit_project(t.project_id) as can_edit, coalesce(t.assignee_id = auth.uid(), false) as mine
   from tasks t join projects pr on pr.id = t.project_id left join profiles p on p.id = t.assignee_id left join milestones m on m.id = t.milestone_id
   where ($1::uuid is null or t.project_id = $1::uuid) and (not $2::boolean or t.assignee_id = auth.uid()) and ($3::boolean or t.status <> 'done')
   order by t.status = 'done', t.due_on nulls last, t.priority desc, t.created_at limit 300`, [f.project ?? null, f.mine ?? false, f.done ?? false]);

export type MoneyRow = { id: string; nature: string; direction: string; category: string; description: string | null; amount: number; currency: string; occurred_on: string; invoice_ref: string | null; payment_status: string | null; project: string | null };
export type MoneyTotal = { nature: string; direction: string; currency: string; amount: number };
export const getFinance = (userId: string) => asUser(userId, async (q) => {
  const number = <T extends { amount: number | string }>(rows: T[]) => rows.map((r) => ({ ...r, amount: Number(r.amount) }));
  return {
    totals: number(await q<MoneyTotal>("select nature, direction, currency::text as currency, sum(amount_minor)::text as amount from financial_records group by 1, 2, 3")),
    records: number(await q<MoneyRow>(
      `select f.id, f.nature, f.direction, f.category, f.description, f.amount_minor::text as amount, f.currency::text as currency, f.occurred_on::text as occurred_on,
         f.invoice_ref, f.payment_status, pr.name as project
       from financial_records f left join projects pr on pr.id = f.project_id order by f.occurred_on desc, f.created_at desc limit 300`)),
  };
});

export type PartnershipRow = { id: string; name: string; website: string | null; kind: string; status: string; owner_id: string | null; follow_up_on: string | null };
export const listPartnerships = (userId: string) => read<PartnershipRow>(userId,
  `select pa.id, o.name, o.website, pa.kind, pa.status, pa.owner_id, pa.follow_up_on::text as follow_up_on
   from partnerships pa join organisations o on o.id = pa.organisation_id order by pa.status = 'ended', pa.follow_up_on nulls last, o.name`);

export type EnquiryRow = { id: string; kind: string; name: string; email: string; organisation: string | null; vertical: Vertical | null; message: string; status: string; received: string };
export const listEnquiries = (userId: string) => read<EnquiryRow>(userId,
  `select id, kind, name, email, organisation, vertical::text as vertical, message, status, (created_at at time zone 'Asia/Kolkata')::date::text as received
   from enquiries order by status = 'spam', status = 'answered', created_at desc limit 200`);

export type PieceRow = { id: string; slug: string; kind: PublicationKind; vertical: Vertical | null; title: string; status: string; published: string | null };
export const listPieces = (userId: string) => read<PieceRow>(userId,
  "select id, slug, kind, vertical::text as vertical, title, status, published_at::date::text as published from publications order by status = 'withdrawn', updated_at desc limit 300");
export type Piece = PieceRow & { standfirst: string; body: string; authors: string; method: string | null; limitations: string | null; sample_size: number | null };
// RLS also lets everyone read published pieces; the page checks who may edit.
export const getPiece = (userId: string, id: string) => one<Piece>(userId,
  `select id, slug, kind, vertical::text as vertical, title, status, published_at::date::text as published, standfirst, body,
     array_to_string(authors, ', ') as authors, method, limitations, sample_size from publications where id = $1`, id);
