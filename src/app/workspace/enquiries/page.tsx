import type { Metadata } from "next";
import { ActionForm, Field } from "@/components/workspace/form";
import { Badge, Card, Title } from "@/components/workspace/ui";
import { enquiryKinds, type EnquiryKind } from "@/lib/enquiry";
import { formatDate, verticalNames } from "@/lib/publications";
import { enquiryStatuses } from "@/lib/workspace";
import { requireViewer } from "@/server/viewer";
import { listEnquiries } from "@/server/workspace";
import { enquiryToClient, setEnquiry } from "../actions";

export const metadata: Metadata = { title: "Enquiries" };

export default async function Enquiries() {
  const v = await requireViewer((x) => x.can("enquiries.manage"));
  const items = await listEnquiries(v.id);
  return (
    <>
      <Title text="Messages from the website. Replies go from your own email; mark them answered here afterwards.">Enquiries</Title>
      {items.length === 0 && <p>No enquiries yet.</p>}
      <ul className="grid gap-3">{items.map((e) => (
        <li key={e.id}><Card>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div><h2 className="heading text-2xl">{e.name}</h2><p className="mt-2">{e.organisation && `${e.organisation} · `}<a href={`mailto:${e.email}`} className="link break-all">{e.email}</a></p></div>
            <Badge>{enquiryStatuses[e.status as keyof typeof enquiryStatuses]}</Badge>
          </div>
          <p className="mt-3 text-[0.95rem]">{enquiryKinds[e.kind as EnquiryKind]}{e.vertical && ` · ${verticalNames[e.vertical]}`} · {formatDate(e.received)}</p>
          <p className="my-5 max-w-[75ch] break-words whitespace-pre-line">{e.message}</p>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-ink/15 pt-5">
            <ActionForm key={e.status} inline action={setEnquiry} submit="Save" label={`Save status for ${e.name}`} hidden={{ id: e.id }}><Field hideLabel label={`Status for ${e.name}`} name="status" options={enquiryStatuses} value={e.status} /></ActionForm>
            {e.status === "new" && v.can("clients.write") && <ActionForm inline quiet action={enquiryToClient} submit="Turn into a client" label={`Turn ${e.name} into a client`} hidden={{ id: e.id }} />}
          </div>
        </Card></li>
      ))}</ul>
    </>
  );
}
