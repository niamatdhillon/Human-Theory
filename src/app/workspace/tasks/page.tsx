import type { Metadata } from "next";
import Link from "next/link";
import { TaskTable } from "@/components/workspace/tasks";
import { Title } from "@/components/workspace/ui";
import { requireViewer } from "@/server/viewer";
import { listTasks } from "@/server/workspace";

export const metadata: Metadata = { title: "Tasks" };

export default async function Tasks({ searchParams }: PageProps<"/workspace/tasks">) {
  const v = await requireViewer((x) => x.isStaff);
  const all = (await searchParams).show === "all";
  const tasks = await listTasks(v.id, { mine: !all });
  const tab = (on: boolean) => `rounded-full border-2 px-5 py-2 font-semibold ${on ? "border-ink bg-ink text-paper" : "border-ink"}`;
  return (
    <>
      <Title text="Open tasks only. Finished ones stay on their project. Add tasks from a project’s page.">Tasks</Title>
      <nav aria-label="Which tasks" className="flex gap-2"><Link href="/workspace/tasks" aria-current={all ? undefined : "page"} className={tab(!all)}>Mine</Link><Link href="/workspace/tasks?show=all" aria-current={all ? "page" : undefined} className={tab(all)}>Everyone’s</Link></nav>
      <TaskTable project tasks={tasks} empty={all ? "No open tasks." : "Nothing is assigned to you."} />
    </>
  );
}
