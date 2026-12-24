import Link from "next/link";
import { removeTask, setTaskStatus } from "@/app/workspace/actions";
import { formatDate } from "@/lib/publications";
import { priorities, taskStatuses } from "@/lib/workspace";
import type { TaskRow } from "@/server/workspace";
import { ActionForm, Field } from "./form";
import { Badge, Table } from "./ui";

export const TaskTable = ({ tasks, project = false, empty }: { tasks: TaskRow[]; project?: boolean; empty: string }) => (
  <Table label="Tasks" empty={empty} head={["Task", ...(project ? ["Project"] : []), "Priority", "Who", "Due", "Status"]} rows={tasks.map((t) => ({ id: t.id, cells: [
    <div key="t" className="max-w-[42ch]"><p className="font-bold">{t.title}</p>{t.detail && <p className="break-words whitespace-pre-line">{t.detail}</p>}{t.milestone && <p className="text-[0.95rem]">{t.milestone}</p>}</div>,
    ...(project ? [<Link key="p" href={`/workspace/projects/${t.project_id}`} className="link">{t.project}</Link>] : []),
    <Badge key="pr">{priorities[t.priority as keyof typeof priorities]}</Badge>, t.assignee,
    t.due_on && <>{formatDate(t.due_on)}{t.late && <b className="block">Late</b>}</>,
    t.can_edit || t.mine ? <div key="s" className="grid justify-items-start gap-1">
      <ActionForm key={t.status} inline action={setTaskStatus} submit="Save" label={`Save status for ${t.title}`} hidden={{ id: t.id }}><Field hideLabel label={`Status for ${t.title}`} name="status" options={taskStatuses} value={t.status} /></ActionForm>
      {t.can_edit && <ActionForm inline quiet action={removeTask} submit="Delete" label={`Delete ${t.title}`} confirm={`Delete “${t.title}”? This can’t be undone.`} hidden={{ id: t.id }} />}
    </div> : <Badge key="s">{taskStatuses[t.status as keyof typeof taskStatuses]}</Badge>,
  ] }))} />
);
