"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { schemas as s, toSlug, type FormState } from "@/lib/workspace";
import { must, perform, Refused } from "@/server/action";
import type { Query } from "@/server/db";
import { assignableWhere } from "@/server/workspace";

// Permissions are not repeated here: each write runs as the signed-in person and
// Row Level Security refuses what they may not do. `must` turns that into a message.
type Result = Promise<FormState>;
const plain = ({ status, message, fields }: FormState): FormState => ({ status, message, fields });

// Team -----------------------------------------------------------------------
export async function saveMyName(_: FormState, form: FormData): Result {
  return plain(await perform(s.myName, form, "Saved.", (q, d, me) => must(q("update profiles set full_name = $2 where id = $1 returning id", [me, d.full_name]))));
}
export async function savePerson(_: FormState, form: FormData): Result {
  return plain(await perform(s.person, form, "Saved.", async (q, d) => {
    await must(q("update profiles set full_name = $2, job_title = $3 where id = $1 and app.has_permission('team.manage') returning id", [d.id, d.full_name, d.job_title]));
    await q("insert into team_members (profile_id, department) values ($1, $2) on conflict (profile_id) do update set department = excluded.department", [d.id, d.department]);
  }));
}
export async function setActive(_: FormState, form: FormData): Result {
  return plain(await perform(s.active, form, "Saved.", async (q, d, me) => {
    if (d.id === me) throw new Refused("You can’t deactivate your own account.");
    await must(q("update profiles set is_active = $2::text::boolean where id = $1 and app.has_permission('team.manage') returning id", [d.id, d.is_active]));
  }));
}
export async function changeRole(_: FormState, form: FormData): Result {
  return plain(await perform(s.role, form, "Saved.", async (q, d, me) => {
    if (d.op === "grant") {
      await must(q("insert into user_roles (profile_id, role_key, granted_by) values ($1, $2, $3) returning profile_id", [d.id, d.role, me]));
    } else {
      if (d.id === me && d.role === "super_admin") throw new Refused("You can’t remove your own administrator role. Another administrator has to do it.");
      await must(q("delete from user_roles where profile_id = $1 and role_key = $2 returning profile_id", [d.id, d.role]));
    }
  }));
}

// Clients --------------------------------------------------------------------
async function addClient(q: Query, d: { name: string; website: string | null; industry: string | null; status: string; owner_id: string | null; notes: string | null }) {
  const org = await must(q<{ id: string }>("insert into organisations (name, website, industry) values ($1, $2, $3) returning id", [d.name, d.website, d.industry]));
  const client = await must(q<{ id: string }>("insert into clients (organisation_id, status, owner_id, notes) values ($1, $2, $3, $4) returning id", [org.id, d.status, d.owner_id, d.notes]));
  return { organisation: org.id, client: client.id };
}
export async function createClientRecord(_: FormState, form: FormData): Result {
  const r = await perform(s.client, form, "Client added.", addClient);
  if (r.status === "ok") redirect(`/workspace/clients/${(r.result as { client: string }).client}`);
  return plain(r);
}
export async function saveClient(_: FormState, form: FormData): Result {
  return plain(await perform(s.editClient, form, "Saved.", async (q, d) => {
    const c = await must(q<{ organisation_id: string }>("update clients set status = $2, owner_id = $3, notes = $4 where id = $1 returning organisation_id", [d.id, d.status, d.owner_id, d.notes]));
    await must(q("update organisations set name = $2, website = $3, industry = $4 where id = $1 returning id", [c.organisation_id, d.name, d.website, d.industry]));
  }));
}
export async function addContact(_: FormState, form: FormData): Result {
  return plain(await perform(s.contact, form, "Contact added.", (q, d) =>
    must(q("insert into contacts (organisation_id, full_name, job_title, email, phone) select organisation_id, $2, $3, $4, $5 from clients where id = $1 returning id", [d.id, d.full_name, d.job_title, d.email, d.phone]))));
}
export async function removeContact(_: FormState, form: FormData): Result {
  return plain(await perform(s.id, form, "Removed.", (q, d) => must(q("delete from contacts where id = $1 returning id", [d.id]))));
}
export async function addInteraction(_: FormState, form: FormData): Result {
  return plain(await perform(s.interaction, form, "Logged.", (q, d) =>
    must(q("insert into interactions (organisation_id, kind, summary, occurred_at) select organisation_id, $2, $3, $4::text::timestamp at time zone 'Asia/Kolkata' from clients where id = $1 returning id", [d.id, d.kind, d.summary, d.occurred_on]))));
}

// Projects and tasks -----------------------------------------------------------
export async function createProject(_: FormState, form: FormData): Result {
  const r = await perform(s.project, form, "Project added.", (q, d) =>
    must(q("insert into projects (name, summary, vertical, status, client_id, owner_id, starts_on, due_on) values ($1, $2, $3, $4, $5, $6, $7, $8) returning id",
      [d.name, d.summary, d.vertical, d.status, d.client_id, d.owner_id, d.starts_on, d.due_on])));
  if (r.status === "ok") redirect(`/workspace/projects/${(r.result as { id: string }).id}`);
  return plain(r);
}
export async function saveProject(_: FormState, form: FormData): Result {
  return plain(await perform(s.editProject, form, "Saved.", (q, d) =>
    must(q("update projects set name = $2, summary = $3, vertical = $4, status = $5, client_id = $6, owner_id = $7, starts_on = $8, due_on = $9 where id = $1 returning id",
      [d.id, d.name, d.summary, d.vertical, d.status, d.client_id, d.owner_id, d.starts_on, d.due_on]))));
}
export async function addMember(_: FormState, form: FormData): Result {
  return plain(await perform(s.member, form, "Saved.", (q, d) =>
    must(q(`insert into project_members (project_id, profile_id, can_edit)
      select $1, $2, $3 where exists (select 1 from user_roles ur join roles r on r.key = ur.role_key where ur.profile_id = $2 and r.is_staff)
      on conflict (project_id, profile_id) do update set can_edit = excluded.can_edit returning profile_id`, [d.id, d.profile_id, d.can_edit]))));
}
export async function removeMember(_: FormState, form: FormData): Result {
  return plain(await perform(s.removeMember, form, "Removed.", (q, d) => must(q("delete from project_members where project_id = $1 and profile_id = $2 returning profile_id", [d.id, d.profile_id]))));
}
export async function addMilestone(_: FormState, form: FormData): Result {
  return plain(await perform(s.milestone, form, "Milestone added.", (q, d) => must(q("insert into milestones (project_id, name, due_on) values ($1, $2, $3) returning id", [d.id, d.name, d.due_on]))));
}
export async function setMilestone(_: FormState, form: FormData): Result {
  return plain(await perform(s.milestoneDone, form, "Saved.", (q, d) =>
    must(q("update milestones set completed_at = case when $2::text = 'true' then now() end where id = $1 returning id", [d.id, d.done]))));
}
export async function addTask(_: FormState, form: FormData): Result {
  return plain(await perform(s.task, form, "Task added.", async (q, d) => {
    if (d.assignee_id) await must(q(`select p.id from profiles p where p.id = $2 and ${assignableWhere}`, [d.id, d.assignee_id]), "That person can’t open this project yet. Add them to it first.");
    if (d.milestone_id) await must(q("select id from milestones where id = $1 and project_id = $2", [d.milestone_id, d.id]), "That milestone belongs to another project.");
    await must(q("insert into tasks (project_id, title, detail, priority, assignee_id, milestone_id, due_on) values ($1, $2, $3, $4, $5, $6, $7) returning id",
      [d.id, d.title, d.detail, d.priority, d.assignee_id, d.milestone_id, d.due_on]));
  }));
}
export async function setTaskStatus(_: FormState, form: FormData): Result {
  return plain(await perform(s.taskStatus, form, "Saved.", (q, d) => must(q("update tasks set status = $2 where id = $1 returning id", [d.id, d.status]))));
}
export async function removeTask(_: FormState, form: FormData): Result {
  return plain(await perform(s.id, form, "Deleted.", (q, d) => must(q("delete from tasks where id = $1 returning id", [d.id]))));
}

// Finance and partnerships -----------------------------------------------------
export async function addMoney(_: FormState, form: FormData): Result {
  return plain(await perform(s.money, form, "Record added.", (q, d) =>
    must(q("insert into financial_records (project_id, nature, direction, category, description, amount_minor, occurred_on, invoice_ref, payment_status) values ($1, $2, $3, $4, $5, $6, $7, $8, $9) returning id",
      [d.project_id, d.nature, d.direction, d.category, d.description, d.amount, d.occurred_on, d.invoice_ref, d.payment_status]))));
}
export async function setPayment(_: FormState, form: FormData): Result {
  return plain(await perform(s.payment, form, "Saved.", (q, d) => must(q("update financial_records set payment_status = $2 where id = $1 returning id", [d.id, d.payment_status]))));
}
export async function removeMoney(_: FormState, form: FormData): Result {
  return plain(await perform(s.id, form, "Deleted.", (q, d) => must(q("delete from financial_records where id = $1 returning id", [d.id]))));
}
export async function addPartnership(_: FormState, form: FormData): Result {
  return plain(await perform(s.partnership, form, "Partnership added.", async (q, d) => {
    const org = await must(q<{ id: string }>("insert into organisations (name, website) values ($1, $2) returning id", [d.name, d.website]));
    await must(q("insert into partnerships (organisation_id, kind, status, owner_id, follow_up_on) values ($1, $2, $3, $4, $5) returning id", [org.id, d.kind, d.status, d.owner_id, d.follow_up_on]));
  }));
}
export async function savePartnership(_: FormState, form: FormData): Result {
  return plain(await perform(s.editPartnership, form, "Saved.", (q, d) =>
    must(q("update partnerships set status = $2, owner_id = $3, follow_up_on = $4 where id = $1 returning id", [d.id, d.status, d.owner_id, d.follow_up_on]))));
}

// Enquiries --------------------------------------------------------------------
export async function setEnquiry(_: FormState, form: FormData): Result {
  return plain(await perform(s.enquiry, form, "Saved.", (q, d) => must(q("update enquiries set status = $2 where id = $1 returning id", [d.id, d.status]))));
}
export async function enquiryToClient(_: FormState, form: FormData): Result {
  const r = await perform(s.id, form, "Client added.", async (q, d) => {
    // Claiming the enquiry first means two quick clicks can't make two clients.
    const e = await must(q<{ name: string; email: string; organisation: string | null; message: string }>(
      "update enquiries set status = 'in_review' where id = $1 and status = 'new' returning name, email, organisation, message", [d.id]), "Someone has already picked up this enquiry.");
    const made = await addClient(q, { name: e.organisation || e.name, website: null, industry: null, status: "prospect", owner_id: null, notes: null });
    await must(q("insert into contacts (organisation_id, full_name, email) values ($1, $2, $3) returning id", [made.organisation, e.name, e.email]));
    await must(q("insert into interactions (organisation_id, kind, summary) values ($1, 'note', $2) returning id", [made.organisation, `Website enquiry: ${e.message}`]));
    return made;
  });
  if (r.status === "ok") redirect(`/workspace/clients/${(r.result as { client: string }).client}`);
  return plain(r);
}

// Publishing -------------------------------------------------------------------
export async function createPiece(_: FormState, form: FormData): Result {
  const r = await perform(s.publication, form, "Draft added.", async (q, d) => {
    const base = toSlug(d.title) || "piece";
    const add = (slug: string) => q<{ id: string }>("insert into publications (slug, kind, title) values ($1, $2, $3) on conflict (slug) do nothing returning id", [slug, d.kind, d.title]);
    return (await add(base))[0] ?? must(add(`${base}-${crypto.randomUUID().slice(0, 6)}`));
  });
  if (r.status === "ok") redirect(`/workspace/publishing/${(r.result as { id: string }).id}`);
  return plain(r);
}
export async function savePiece(_: FormState, form: FormData): Result {
  const r = await perform(s.editPublication, form, "Saved.", (q, d) =>
    must(q(`update publications set title = $2, kind = $3, vertical = $4, standfirst = $5, body = $6, authors = coalesce(string_to_array(nullif($7::text, ''), '|'), '{}'),
        method = $8, limitations = $9, sample_size = $10, status = $11::text, published_at = case when $11::text = 'published' then coalesce(published_at, now()) else published_at end
      where id = $1 returning id`,
      [d.id, d.title, d.kind, d.vertical, d.standfirst, d.body, d.authors.split(",").map((a) => a.trim()).filter(Boolean).join("|"), d.method, d.limitations, d.sample_size, d.status])));
  if (r.status === "ok") revalidatePath("/", "layout");
  return plain(r);
}
