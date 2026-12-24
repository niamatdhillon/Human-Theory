import { Field } from "@/components/workspace/form";
import { Pair } from "@/components/workspace/ui";
import { verticalNames } from "@/lib/publications";
import { projectStatuses } from "@/lib/workspace";
import type { ProjectRecord } from "@/server/workspace";

/** Without `clients`, the person can't see client names, so the form keeps the current one untouched. */
export function ProjectFields({ staff, clients, project: p, client }: { staff: Record<string, string>; clients?: Record<string, string>; project?: ProjectRecord; client?: string }) {
  return (
    <>
      <Pair>
        <Field label="Name" name="name" required value={p?.name} /><Field label="Area" name="vertical" options={verticalNames} value={p?.vertical ?? "people"} />
        {clients ? <Field label="Client" name="client_id" options={clients} empty="Internal work, no client" value={p?.client_id ?? client} /> : <input type="hidden" name="client_id" value={p?.client_id ?? ""} />}
        <Field label="Owner" name="owner_id" options={staff} empty="Nobody yet" value={p?.owner_id} />
        <Field label="Status" name="status" options={projectStatuses} value={p?.status ?? "proposed"} /><span className="hidden md:block" />
        <Field label="Starts" name="starts_on" type="date" value={p?.starts_on} /><Field label="Due" name="due_on" type="date" value={p?.due_on} />
      </Pair>
      <Field label="Summary" name="summary" rows={4} value={p?.summary} hint="The client’s own login can read this." />
    </>
  );
}
