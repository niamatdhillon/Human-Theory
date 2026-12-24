import type { Metadata } from "next";
import { ActionForm, Field } from "@/components/workspace/form";
import { Add, Badge, Card, Pair, Title } from "@/components/workspace/ui";
import { formatDate } from "@/lib/publications";
import { partnershipKinds, partnershipStatuses } from "@/lib/workspace";
import { requireViewer } from "@/server/viewer";
import { listPartnerships, staffOptions } from "@/server/workspace";
import { addPartnership, savePartnership } from "../actions";

export const metadata: Metadata = { title: "Partnerships" };

export default async function Partnerships() {
  const v = await requireViewer((x) => x.can("partnerships.manage"));
  const [items, staff] = await Promise.all([listPartnerships(v.id), staffOptions(v.id)]);
  return (
    <>
      <Title text="Kept private. Nothing here appears on the website.">Partnerships</Title>
      <Add title="Add a partnership"><ActionForm clear action={addPartnership} submit="Add partnership"><Pair>
        <Field label="Organisation" name="name" required /><Field label="Website" name="website" type="url" />
        <Field label="Type" name="kind" options={partnershipKinds} value="academic" /><Field label="Status" name="status" options={partnershipStatuses} value="exploring" />
        <Field label="Owner" name="owner_id" options={staff} empty="Nobody yet" /><Field label="Follow up on" name="follow_up_on" type="date" />
      </Pair></ActionForm></Add>
      {items.length ? <ul className="grid gap-3 lg:grid-cols-2">{items.map((p) => (
        <li key={p.id}><Card className="grid gap-5">
          <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="heading text-2xl">{p.name}</h2><p className="mt-2">{partnershipKinds[p.kind as keyof typeof partnershipKinds]}{p.follow_up_on && ` · Follow up ${formatDate(p.follow_up_on)}`}</p>{p.website && <a href={p.website} rel="noreferrer" className="link break-all">{p.website}</a>}</div><Badge>{partnershipStatuses[p.status as keyof typeof partnershipStatuses]}</Badge></div>
          <Add title="Update"><ActionForm action={savePartnership} submit="Save" label={`Save ${p.name}`} hidden={{ id: p.id }}><Pair><Field label="Status" name="status" options={partnershipStatuses} value={p.status} /><Field label="Owner" name="owner_id" options={p.owner_id ? { [p.owner_id]: "Current owner", ...staff } : staff} empty="Nobody yet" value={p.owner_id} /><Field label="Follow up on" name="follow_up_on" type="date" value={p.follow_up_on} /></Pair></ActionForm></Add>
        </Card></li>
      ))}</ul> : <p>No partnerships yet.</p>}
    </>
  );
}
