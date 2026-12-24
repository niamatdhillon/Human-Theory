import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ActionForm, Field } from "@/components/workspace/form";
import { TaskTable } from "@/components/workspace/tasks";
import { Add, Badge, Pair, Section, Title } from "@/components/workspace/ui";
import { formatDate, verticalNames } from "@/lib/publications";
import { priorities, projectStatuses } from "@/lib/workspace";
import { requireViewer } from "@/server/viewer";
import { assigneeOptions, clientOptions, getProject, getProjectParts, listTasks, staffOptions } from "@/server/workspace";
import { addMember, addMilestone, addTask, removeMember, saveProject, setMilestone } from "../../actions";
import { ProjectFields } from "../fields";

export const metadata: Metadata = { title: "Project" };

export default async function ProjectPage({ params }: PageProps<"/workspace/projects/[id]">) {
  const v = await requireViewer((x) => x.roles.length > 0);
  const p = await getProject(v.id, (await params).id);
  if (!p) notFound();
  const edit = p.can_edit;
  const [{ milestones, members }, tasks, staff, assignees, clients] = await Promise.all([
    getProjectParts(v.id, p.id), v.isStaff ? listTasks(v.id, { project: p.id, done: true }) : [], edit ? staffOptions(v.id) : {}, edit ? assigneeOptions(v.id, p.id) : {}, edit && v.can("clients.read") ? clientOptions(v.id) : undefined,
  ]);
  // Keep the current owner and client in the lists even if they are now inactive or archived.
  const owners = p.owner_id ? { [p.owner_id]: p.owner || "Unnamed account", ...staff } : staff;
  const clientList = clients && p.client_id ? { [p.client_id]: p.client ?? "Current client", ...clients } : clients;
  const facts = [verticalNames[p.vertical], p.client, p.owner && `Led by ${p.owner}`, p.starts_on && `Starts ${formatDate(p.starts_on)}`, p.due_on && `Due ${formatDate(p.due_on)}`].filter(Boolean);
  return (
    <>
      <Title back={{ href: "/workspace/projects", label: "All projects" }} text={<><Badge>{projectStatuses[p.status as keyof typeof projectStatuses]}</Badge> <span className="ml-2">{facts.join(" · ")}</span></>}>{p.name}</Title>
      {p.summary && <p className="max-w-[75ch] text-lg whitespace-pre-line">{p.summary}</p>}
      {edit && <Add title="Edit details"><ActionForm action={saveProject} submit="Save" hidden={{ id: p.id }}><ProjectFields project={p} staff={owners} clients={clientList} /></ActionForm></Add>}
      {v.isStaff && <Section title="Tasks">
        {edit && <Add title="Add a task"><ActionForm clear action={addTask} submit="Add task" hidden={{ id: p.id }}>
          <Field label="Task" name="title" required />
          <Pair><Field label="Who" name="assignee_id" options={assignees} empty="Nobody yet" /><Field label="Priority" name="priority" options={priorities} value="normal" /><Field label="Due" name="due_on" type="date" /><Field label="Milestone" name="milestone_id" options={Object.fromEntries(milestones.map((m) => [m.id, m.name]))} empty="None" /></Pair>
          <Field label="Detail" name="detail" rows={3} />
        </ActionForm></Add>}
        <TaskTable tasks={tasks} empty="No tasks yet." />
      </Section>}
      <div className="grid gap-10 lg:grid-cols-2">
        <Section title="Milestones">
          {milestones.length ? <ul className="rounded-3xl bg-white px-6">{milestones.map((m) => <li key={m.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/15 py-4 last:border-0"><span><b>{m.name}</b>{m.due_on && <span className="block">{formatDate(m.due_on)}</span>}</span><span className="flex items-center gap-4">{m.done && <Badge>Done</Badge>}{edit && <ActionForm inline quiet action={setMilestone} submit={m.done ? "Reopen" : "Mark done"} label={`${m.done ? "Reopen" : "Mark done"}: ${m.name}`} hidden={{ id: m.id, done: String(!m.done) }} />}</span></li>)}</ul> : <p>No milestones yet.</p>}
          {edit && <Add title="Add a milestone"><ActionForm clear action={addMilestone} submit="Add milestone" hidden={{ id: p.id }}><Pair><Field label="Name" name="name" required /><Field label="Due" name="due_on" type="date" /></Pair></ActionForm></Add>}
        </Section>
        {v.isStaff && <Section title="People on this project">
          {members.length ? <ul className="rounded-3xl bg-white px-6">{members.map((m) => <li key={m.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/15 py-4 last:border-0"><span><b>{m.name}</b><span className="block">{m.can_edit ? "Can edit" : "Can view"}</span></span>{edit && <ActionForm inline quiet action={removeMember} submit="Remove" label={`Remove ${m.name}`} confirm={`Remove ${m.name} from this project?`} hidden={{ id: p.id, profile_id: m.id }} />}</li>)}</ul> : <p>Nobody has been added. The owner, founders and administrators always have access.</p>}
          {edit && <Add title="Add someone"><ActionForm clear action={addMember} submit="Add to project" hidden={{ id: p.id }}><Field label="Person" name="profile_id" options={staff} empty="Choose a person" /><label className="flex items-center gap-3"><input type="checkbox" name="can_edit" className="size-6 accent-blue" />Can edit this project</label></ActionForm></Add>}
        </Section>}
      </div>
    </>
  );
}
