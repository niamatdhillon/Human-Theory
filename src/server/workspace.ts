import "server-only";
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
