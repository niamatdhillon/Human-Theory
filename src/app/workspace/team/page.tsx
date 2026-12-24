import type { Metadata } from "next";
import { ActionForm, Field } from "@/components/workspace/form";
import { Add, Badge, Card, Pair, Title } from "@/components/workspace/ui";
import { formatDate } from "@/lib/publications";
import { requireViewer } from "@/server/viewer";
import { listPeople, roleOptions } from "@/server/workspace";
import { changeRole, savePerson, setActive } from "../actions";

export const metadata: Metadata = { title: "Team" };

export default async function Team() {
  const v = await requireViewer((x) => x.isStaff);
  const [people, roles] = await Promise.all([listPeople(v.id), roleOptions(v.id)]);
  const manage = v.can("team.manage"), grant = v.can("roles.manage");
  return (
    <>
      <Title text={grant ? "New accounts are created in Supabase and arrive here with no access until you give them a role." : "Only an administrator can change roles."}>Team</Title>
      <ul className="grid gap-3 lg:grid-cols-2">{people.map((p) => {
        const held = p.role_keys?.split(",") ?? [];
        const name = p.full_name || "Unnamed account";
        const spare = Object.fromEntries(Object.entries(roles).filter(([k]) => !held.includes(k)));
        return (
          <li key={p.id}><Card className="grid h-full content-start gap-4">
            <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="heading text-2xl">{name}{p.id === v.id && " (you)"}</h2><p className="mt-2">{[p.job_title, p.department].filter(Boolean).join(", ") || `Joined ${formatDate(p.joined)}`}</p></div>{!p.is_active && <Badge>Deactivated</Badge>}</div>
            <ul className="flex flex-wrap items-center gap-3">{held.length ? held.map((r) => <li key={r} className="flex items-center gap-2"><Badge>{roles[r] ?? r}</Badge>{grant && !(p.id === v.id && r === "super_admin") && <ActionForm inline quiet action={changeRole} submit="Remove" label={`Remove ${roles[r]} from ${name}`} confirm={`Remove ${roles[r]} from ${name}?`} hidden={{ id: p.id, role: r, op: "revoke" }} />}</li>) : <li>No role, so no access.</li>}</ul>
            <p>{p.open_tasks} open {p.open_tasks === 1 ? "task" : "tasks"} that you can see</p>
            {grant && <ActionForm key={held.join()} inline action={changeRole} submit="Give role" label={`Give ${name} this role`} hidden={{ id: p.id, op: "grant" }}><Field hideLabel label={`New role for ${name}`} name="role" options={spare} empty="Choose a role" /></ActionForm>}
            {manage && <Add title="Edit"><div className="grid gap-5"><ActionForm action={savePerson} submit="Save" label={`Save ${name}`} hidden={{ id: p.id }}><Pair><Field label="Name" name="full_name" required value={p.full_name} /><Field label="Job title" name="job_title" value={p.job_title} /><Field label="Department" name="department" value={p.department} /></Pair></ActionForm>
              {p.id !== v.id && <ActionForm inline quiet action={setActive} submit={p.is_active ? "Deactivate this account" : "Reactivate this account"} label={`${p.is_active ? "Deactivate" : "Reactivate"} ${name}`} confirm={p.is_active ? `Deactivate ${name}? They lose access straight away.` : undefined} hidden={{ id: p.id, is_active: String(!p.is_active) }} />}</div></Add>}
          </Card></li>
        );
      })}</ul>
    </>
  );
}
