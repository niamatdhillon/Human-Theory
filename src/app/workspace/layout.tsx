import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { signOut } from "@/app/login/actions";
import { WorkspaceNav } from "@/components/workspace/nav";
import { getViewer } from "@/server/viewer";

export const metadata: Metadata = { title: { default: "Workspace", template: "%s | Workspace" }, robots: { index: false } };

export default async function WorkspaceLayout({ children }: { children: ReactNode }) {
  const v = await getViewer();
  if (!v) return <main className="shell py-20"><h1 className="heading text-4xl">The database isn’t connected</h1><p className="mt-4">Set DATABASE_URL, then reload.</p></main>;
  const items: [string, string, boolean][] = [
    ["/workspace", "Overview", true],
    ["/workspace/enquiries", "Enquiries", v.can("enquiries.manage")],
    ["/workspace/clients", "Clients", v.can("clients.read")],
    ["/workspace/projects", "Projects", v.roles.length > 0],
    ["/workspace/tasks", "Tasks", v.isStaff],
    ["/workspace/team", "Team", v.isStaff],
    ["/workspace/finance", "Finance", v.can("finance.read")],
    ["/workspace/partnerships", "Partnerships", v.can("partnerships.manage")],
    ["/workspace/publishing", "Publishing", v.can("publications.manage")],
  ];
  return (
    <div className="min-h-svh">
      <a href="#main" className="btn btn-lime fixed top-3 left-3 z-50 -translate-y-24 focus:translate-y-0">Skip to content</a>
      <header className="surface-ink">
        <div className="shell flex flex-wrap items-center justify-between gap-4 py-4">
          <Link href="/" className="heading text-lg uppercase">Human <span className="text-lime">Theory</span></Link>
          <form action={signOut} className="flex items-center gap-5"><span className="text-[0.95rem] break-all">{v.email}</span><button className="link whitespace-nowrap">Sign out</button></form>
        </div>
        <WorkspaceNav items={items.filter((i) => i[2]).map(([href, label]) => ({ href, label }))} />
      </header>
      <main id="main" tabIndex={-1} className="shell grid grid-cols-[minmax(0,1fr)] gap-10 py-12 outline-none">{children}</main>
    </div>
  );
}
