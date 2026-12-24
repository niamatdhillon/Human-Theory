import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm, Field } from "@/components/workspace/form";
import { Add, Badge, Pair, Table, Title } from "@/components/workspace/ui";
import { formatDate, publicationKinds } from "@/lib/publications";
import { publicationStatuses } from "@/lib/workspace";
import { requireViewer } from "@/server/viewer";
import { listPieces } from "@/server/workspace";
import { createPiece } from "../actions";

export const metadata: Metadata = { title: "Publishing" };

export default async function Publishing() {
  const v = await requireViewer((x) => x.can("publications.manage"));
  const pieces = await listPieces(v.id);
  return (
    <>
      <Title text="Write articles and research for the Insights page. A draft stays private until you publish it.">Publishing</Title>
      <Add title="Start a draft"><ActionForm action={createPiece} submit="Start writing"><Pair><Field label="Title" name="title" required hint="The web address is made from this and doesn’t change later." /><Field label="Type" name="kind" options={publicationKinds} value="article" /></Pair></ActionForm></Add>
      <Table label="Publications" empty="Nothing written yet." head={["Title", "Type", "Status", "Published"]} rows={pieces.map((p) => ({ id: p.id, cells: [<Link key="t" href={`/workspace/publishing/${p.id}`} className="link">{p.title}</Link>, publicationKinds[p.kind], <Badge key="s">{publicationStatuses[p.status as keyof typeof publicationStatuses]}</Badge>, p.published && formatDate(p.published)] }))} />
    </>
  );
}
