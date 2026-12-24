import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm, Field } from "@/components/workspace/form";
import { Card, Pair, Title } from "@/components/workspace/ui";
import { publicationKinds, verticalNames } from "@/lib/publications";
import { publicationStatuses } from "@/lib/workspace";
import { requireViewer } from "@/server/viewer";
import { getPiece } from "@/server/workspace";
import { savePiece } from "../../actions";

export const metadata: Metadata = { title: "Edit publication" };

export default async function EditPiece({ params }: PageProps<"/workspace/publishing/[id]">) {
  const v = await requireViewer((x) => x.can("publications.manage"));
  const p = await getPiece(v.id, (await params).id);
  if (!p) notFound();
  return (
    <>
      <Title back={{ href: "/workspace/publishing", label: "All publications" }} text={p.status === "published" ? <Link href={`/insights/${p.slug}`} className="link">See it on the website</Link> : `Private. When published it will be at /insights/${p.slug}`}>{p.title}</Title>
      <Card><ActionForm action={savePiece} submit="Save" hidden={{ id: p.id }}>
        <Field label="Title" name="title" required value={p.title} />
        <Field label="Introduction" name="standfirst" rows={2} value={p.standfirst} hint="One or two sentences, shown in lists and under the title." />
        <Field label="Text" name="body" rows={18} value={p.body} hint="Leave a blank line between paragraphs." />
        <Pair>
          <Field label="Type" name="kind" options={publicationKinds} value={p.kind} /><Field label="Area" name="vertical" options={verticalNames} empty="None" value={p.vertical} />
          <Field label="Authors" name="authors" value={p.authors} hint="Separate names with commas." /><Field label="Sample size" name="sample_size" type="number" value={p.sample_size} hint="Only for research with real participants." />
        </Pair>
        <Field label="Method" name="method" rows={4} value={p.method} hint="Required for research papers and industry reports." />
        <Field label="Limitations" name="limitations" rows={4} value={p.limitations} hint="Required for research papers and industry reports. Readers see this as “What this can’t tell you”." />
        <Field label="Status" name="status" options={publicationStatuses} value={p.status} hint="Published pieces are visible to everyone as soon as you save." />
      </ActionForm></Card>
    </>
  );
}
