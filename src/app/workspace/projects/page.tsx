import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm } from "@/components/workspace/form";
import { Add, Badge, Table, Title } from "@/components/workspace/ui";
import { formatDate, verticalNames } from "@/lib/publications";
import { projectStatuses } from "@/lib/workspace";
import { requireViewer } from "@/server/viewer";
import { clientOptions, listProjects, staffOptions } from "@/server/workspace";
import { createProject } from "../actions";
import { ProjectFields } from "./fields";

export const metadata: Metadata = { title: "Projects" };

export default async function Projects({ searchParams }: PageProps<"/workspace/projects">) {
  const v = await requireViewer((x) => x.roles.length > 0);
  const create = v.can("projects.create");
  const [projects, staff, clients, { client }] = await Promise.all([listProjects(v.id), create ? staffOptions(v.id) : {}, create ? clientOptions(v.id) : {}, searchParams]);
  return (
    <>
      <Title>Projects</Title>
      {create && <Add title="Add a project" open={Boolean(client)}><ActionForm action={createProject} submit="Add project"><ProjectFields staff={staff} clients={clients} client={typeof client === "string" ? client : undefined} /></ActionForm></Add>}
      <Table label="Projects" empty={v.isStaff ? "No projects that you can see yet." : "Nothing has been shared with you yet."} head={["Name", "Status", "Area", "Due", ...(v.isStaff ? ["Client", "Owner", "Open tasks"] : [])]} rows={projects.map((p) => ({ id: p.id, cells: [
        <Link key="n" href={`/workspace/projects/${p.id}`} className="link">{p.name}</Link>, <Badge key="s">{projectStatuses[p.status as keyof typeof projectStatuses]}</Badge>, verticalNames[p.vertical],
        p.due_on && <>{formatDate(p.due_on)}{p.late && <b className="block">Late</b>}</>, ...(v.isStaff ? [p.client, p.owner, p.open_tasks] : []),
      ] }))} />
    </>
  );
}
