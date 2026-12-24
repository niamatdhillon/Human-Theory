import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Unavailable } from "@/components/publication-list";
import { TransitionLink } from "@/components/transition-link";
import { formatDate, publicationKinds, verticalNames } from "@/lib/publications";
import { getPublication } from "@/server/publishing";

const load = cache(getPublication);

export async function generateMetadata({ params }: PageProps<"/insights/[slug]">): Promise<Metadata> {
  const result = await load((await params).slug);
  const p = result.ok ? result.items[0] : undefined;
  return p ? { title: p.title, description: p.standfirst, authors: p.authors.map((name) => ({ name })), openGraph: { type: "article", publishedTime: new Date(p.published_at).toISOString() } } : { title: "Publication" };
}

export default async function PublicationPage({ params }: PageProps<"/insights/[slug]">) {
  const result = await load((await params).slug);
  if (!result.ok) return <div className="shell py-48"><Unavailable what="This publication" /></div>;
  const p = result.items[0];
  if (!p) notFound();
  const facts: [string, string][] = [
    ["Type", publicationKinds[p.kind]],
    ["Published", formatDate(p.published_at)],
    ...(p.vertical ? [["Area", verticalNames[p.vertical]] as [string, string]] : []),
    ...(p.authors.length ? [["By", p.authors.join(", ")] as [string, string]] : []),
    ...(p.sample_size ? [["Sample size", p.sample_size.toLocaleString("en-IN")] as [string, string]] : []),
  ];
  return (
    <article>
      <header className="surface-blue pt-40 pb-16 lg:pt-52">
        <div className="shell"><h1 className="heading max-w-[18ch] text-[clamp(2.5rem,6.4vw,6.5rem)]">{p.title}</h1>{p.standfirst && <p className="serif mt-8 max-w-[36ch] text-[clamp(1.7rem,3vw,3rem)] text-lime">{p.standfirst}</p>}</div>
      </header>
      <div className="shell grid gap-12 py-16 lg:grid-cols-[1fr_2.4fr] lg:py-24">
        <dl className="grid content-start gap-4">{facts.map(([k, v]) => <div key={k} className="border-t-2 pt-3"><dt className="text-[0.95rem]">{k}</dt><dd className="font-bold">{v}</dd></div>)}</dl>
        <div className="max-w-[68ch] text-lg leading-relaxed lg:text-xl lg:leading-relaxed">
          {p.body.split(/\n{2,}/).map((text, i) => <p key={i} className="mb-6 whitespace-pre-line">{text}</p>)}
          {p.method && <section className="mt-12"><h2 className="heading mb-3 text-3xl">Method</h2><p className="whitespace-pre-line">{p.method}</p></section>}
          {p.limitations && <section className="surface-ink mt-12 rounded-panel p-8"><h2 className="heading mb-3 text-3xl text-lime">What this can’t tell you</h2><p className="whitespace-pre-line">{p.limitations}</p></section>}
          <p className="mt-12"><TransitionLink href="/insights" className="link">All insights</TransitionLink></p>
        </div>
      </div>
    </article>
  );
}
