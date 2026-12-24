import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm, Field } from "@/components/workspace/form";
import { Add, Badge, Pair, Section, Table, Title } from "@/components/workspace/ui";
import { formatDate } from "@/lib/publications";
import { clientStatuses, interactionKinds, projectStatuses } from "@/lib/workspace";
import { requireViewer } from "@/server/viewer";
import { getClient, getClientHistory, listProjects, staffOptions } from "@/server/workspace";
import { addContact, addInteraction, removeContact, saveClient } from "../../actions";
import { ClientFields } from "../fields";

export const metadata: Metadata = { title: "Client" };

export default async function ClientPage({ params }: PageProps<"/workspace/clients/[id]">) {
  const v = await requireViewer((x) => x.can("clients.read"));
  const c = await getClient(v.id, (await params).id);
  if (!c) notFound();
  const [{ contacts, interactions }, projects, staff] = await Promise.all([getClientHistory(v.id, c.organisation_id), listProjects(v.id, c.id), staffOptions(v.id)]);
  const write = v.can("clients.write");
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  return (
    <>
      <Title back={{ href: "/workspace/clients", label: "All clients" }} text={<><Badge>{clientStatuses[c.status as keyof typeof clientStatuses]}</Badge> {c.website && <a href={c.website} rel="noreferrer" className="link ml-3 break-all">{c.website}</a>}</>}>{c.name}</Title>
      {write ? <Add title="Edit details"><ActionForm action={saveClient} submit="Save" hidden={{ id: c.id }}><ClientFields client={c} staff={c.owner_id && !staff[c.owner_id] ? { ...staff, [c.owner_id]: "Current owner (inactive)" } : staff} /></ActionForm></Add> : c.notes && <p className="max-w-[75ch] whitespace-pre-line">{c.notes}</p>}
      <Section title="Projects">
        <Table label="Projects" empty="No projects that you can see." head={["Name", "Status", "Due"]} rows={projects.map((p) => ({ id: p.id, cells: [<Link key="n" href={`/workspace/projects/${p.id}`} className="link">{p.name}</Link>, <Badge key="s">{projectStatuses[p.status as keyof typeof projectStatuses]}</Badge>, p.due_on && formatDate(p.due_on)] }))} />
        {v.can("projects.create") && <p><Link href={`/workspace/projects?client=${c.id}`} className="link">Start a project for this client</Link></p>}
      </Section>
      <Section title="Contacts">
        <Table label="Contacts" empty="No contacts yet." head={["Name", "Role", "Email", "Phone", ...(write ? ["Remove"] : [])]} rows={contacts.map((p) => ({ id: p.id, cells: [<b key="n">{p.full_name}</b>, p.job_title, p.email && <a key="e" href={`mailto:${p.email}`} className="link">{p.email}</a>, p.phone,
          ...(write ? [<ActionForm key="r" quiet inline action={removeContact} submit="Remove" label={`Remove ${p.full_name}`} confirm={`Remove ${p.full_name}? This can’t be undone.`} hidden={{ id: p.id }} />] : [])] }))} />
        {write && <Add title="Add a contact"><ActionForm clear action={addContact} submit="Add contact" hidden={{ id: c.id }}><Pair><Field label="Name" name="full_name" required /><Field label="Role" name="job_title" /><Field label="Email" name="email" type="email" /><Field label="Phone" name="phone" type="tel" /></Pair></ActionForm></Add>}
      </Section>
      <Section title="History">
        {write && <Add title="Log a conversation"><ActionForm clear action={addInteraction} submit="Log it" hidden={{ id: c.id }}><Pair><Field label="Type" name="kind" options={interactionKinds} value="meeting" /><Field label="Date" name="occurred_on" type="date" required value={today} /></Pair><Field label="What happened" name="summary" rows={4} required /></ActionForm></Add>}
        {interactions.length ? <ol className="rounded-3xl bg-white px-6">{interactions.map((i) => <li key={i.id} className="border-b border-ink/15 py-4 last:border-0"><p className="font-bold">{interactionKinds[i.kind as keyof typeof interactionKinds]} · {formatDate(i.occurred_on)}{i.author && ` · ${i.author}`}</p><p className="mt-1 max-w-[80ch] break-words whitespace-pre-line">{i.summary}</p></li>)}</ol> : <p>Nothing logged yet.</p>}
      </Section>
    </>
  );
}
