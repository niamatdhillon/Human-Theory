import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { signOut } from "@/app/login/actions";
import { enquiryKinds, type EnquiryKind } from "@/lib/enquiry";
import { formatDate } from "@/lib/publications";
import { currentUser } from "@/server/auth";
import { databaseConfigured } from "@/server/db";
import { getOverview } from "@/server/workspace";

export const metadata: Metadata = { title: "Workspace", robots: { index: false } };

export default async function Workspace() {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (!databaseConfigured()) return <main className="shell py-20"><h1 className="heading text-4xl">The database isn’t connected</h1><p className="mt-4">Set DATABASE_URL, then reload.</p></main>;
  const o = await getOverview(user.id);
  const metrics: [string, number][] = o.isStaff
    ? [["Active projects", o.metrics.projects], ["Active clients", o.metrics.clients], ["Studies under way", o.metrics.studies], ["Released reports", o.metrics.reports], ["Open tasks", o.metrics.tasks]]
    : [["Active projects", o.metrics.projects], ["Reports for you", o.metrics.reports]];
  return (
    <div className="min-h-svh">
      <header className="surface-ink"><div className="shell flex flex-wrap items-center justify-between gap-4 py-4"><p className="heading text-lg uppercase">Human <span className="text-lime">Theory</span></p><form action={signOut} className="flex items-center gap-5"><span className="text-[0.95rem]">{user.email}</span><button className="link">Sign out</button></form></div></header>
      <main className="shell grid gap-12 py-12">
        <div><h1 className="heading text-[clamp(2.2rem,4vw,3.6rem)]">{o.name ? `Hello, ${o.name}` : "Overview"}</h1><p className="mt-3">{o.roles.length ? o.roles.join(", ") : "Your account has no role yet. An administrator needs to give you one before anything appears here."}</p></div>
        {o.roles.length > 0 && <>
          <section aria-label="Totals"><dl className="grid grid-cols-2 gap-3 lg:grid-cols-5">{metrics.map(([label, n], i) => <div key={label} className={`${i === 0 ? "surface-blue" : "bg-white"} flex flex-col-reverse justify-end gap-6 rounded-3xl p-5`}><dd className="heading text-5xl tabular-nums">{n}</dd><dt className="font-semibold">{label}</dt></div>)}</dl><p className="mt-3 text-[0.95rem]">Counts cover the records you have access to.</p></section>
          <section aria-labelledby="deadlines"><h2 id="deadlines" className="heading mb-4 text-2xl">Next deadlines</h2>{o.deadlines.length ? <ul className="rounded-3xl bg-white px-6">{o.deadlines.map((d) => <li key={d.id} className="flex justify-between gap-6 border-b border-ink/15 py-4 last:border-0"><span className="font-semibold">{d.name}</span><time dateTime={d.due_on}>{formatDate(d.due_on)}</time></li>)}</ul> : <p>No active projects have a deadline coming up.</p>}</section>
          {o.canReadEnquiries && <section aria-labelledby="enquiries"><h2 id="enquiries" className="heading mb-4 text-2xl">New enquiries</h2>{o.enquiries.length ? (
            <div className="overflow-x-auto rounded-3xl bg-white px-6"><table className="w-full min-w-2xl text-left"><thead><tr className="border-b-2">{["Received", "From", "About", "Message"].map((h) => <th key={h} scope="col" className="py-4 pr-6 font-bold">{h}</th>)}</tr></thead><tbody>{o.enquiries.map((e) => <tr key={e.id} className="border-b border-ink/15 align-top last:border-0"><td className="py-4 pr-6 whitespace-nowrap">{formatDate(e.created_at)}</td><td className="py-4 pr-6 font-semibold">{e.name}{e.organisation && <span className="block font-normal">{e.organisation}</span>}</td><td className="py-4 pr-6">{enquiryKinds[e.kind as EnquiryKind]}</td><td className="max-w-[50ch] py-4 whitespace-pre-line">{e.message}</td></tr>)}</tbody></table></div>
          ) : <p>No new enquiries.</p>}</section>}
        </>}
      </main>
    </div>
  );
}
