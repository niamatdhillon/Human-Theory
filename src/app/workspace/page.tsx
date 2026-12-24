import Link from "next/link";
import { ActionForm, Field } from "@/components/workspace/form";
import { Card, Section, Title } from "@/components/workspace/ui";
import { enquiryKinds, type EnquiryKind } from "@/lib/enquiry";
import { formatDate } from "@/lib/publications";
import { getViewer } from "@/server/viewer";
import { getOverview } from "@/server/workspace";
import { saveMyName } from "./actions";

export default async function Workspace() {
  const v = await getViewer();
  if (!v) return null; // the layout explains
  const o = await getOverview(v.id);
  const metrics: [string, number, string][] = o.isStaff
    ? [["Active projects", o.metrics.projects, "/workspace/projects"], ...(v.can("clients.read") ? [["Active clients", o.metrics.clients, "/workspace/clients"] as [string, number, string]] : []), ["Open tasks", o.metrics.tasks, "/workspace/tasks"], ["Studies under way", o.metrics.studies, ""], ["Released reports", o.metrics.reports, ""]]
    : [["Active projects", o.metrics.projects, "/workspace/projects"], ["Reports for you", o.metrics.reports, ""]];
  return (
    <>
      <Title text={v.roles.length ? v.roles.join(", ") : "Your account has no role yet. An administrator needs to give you one before anything appears here."}>{v.name ? `Hello, ${v.name}` : "Overview"}</Title>
      {!v.name && <Card className="max-w-xl"><ActionForm action={saveMyName} submit="Save name"><Field label="Your name" name="full_name" required hint="So the team can tell which account is yours." /></ActionForm></Card>}
      {v.roles.length > 0 && <>
        <section aria-label="Totals">
          <dl className="grid grid-cols-2 gap-3 lg:grid-cols-5">{metrics.map(([label, n, href], i) => <div key={label} className={`${i === 0 ? "surface-blue" : "bg-white"} flex flex-col-reverse justify-end gap-6 rounded-3xl p-5`}><dd className="heading text-5xl tabular-nums">{n}</dd><dt className="font-semibold">{href ? <Link href={href} className="link">{label}</Link> : label}</dt></div>)}</dl>
          <p className="mt-3 text-[0.95rem]">Counts cover the records you have access to.</p>
        </section>
        <Section title="Next deadlines">{o.deadlines.length ? <ul className="rounded-3xl bg-white px-6">{o.deadlines.map((d) => <li key={d.id} className="flex justify-between gap-6 border-b border-ink/15 py-4 last:border-0"><Link href={`/workspace/projects/${d.id}`} className="link">{d.name}</Link><time dateTime={d.due_on}>{formatDate(d.due_on)}</time></li>)}</ul> : <p>No active projects have a deadline coming up.</p>}</Section>
        {v.can("enquiries.manage") && <Section title="New enquiries">{o.enquiries.length ? <>
          <ul className="rounded-3xl bg-white px-6">{o.enquiries.slice(0, 5).map((e) => <li key={e.id} className="grid gap-1 border-b border-ink/15 py-4 last:border-0"><p><span className="font-bold">{e.name}</span>{e.organisation && `, ${e.organisation}`} · {enquiryKinds[e.kind as EnquiryKind]} · {formatDate(e.created_at)}</p><p className="line-clamp-2 max-w-[90ch] break-words">{e.message}</p></li>)}</ul>
          <p><Link href="/workspace/enquiries" className="link">Read and reply</Link></p>
        </> : <p>No new enquiries.</p>}</Section>}
      </>}
    </>
  );
}
