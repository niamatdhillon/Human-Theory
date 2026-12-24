import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Unavailable } from "@/components/publication-list";
import { TransitionLink } from "@/components/transition-link";
import { verticalNames } from "@/lib/publications";
import { getCaseStudy } from "@/server/publishing";

const load = cache(getCaseStudy);

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const result = await load((await params).slug);
  return { title: (result.ok && result.items[0]?.title) || "Case study" };
}

export default async function CaseStudyPage({ params }: PageProps<"/work/[slug]">) {
  const result = await load((await params).slug);
  if (!result.ok) return <div className="shell py-48"><Unavailable what="This case study" /></div>;
  const c = result.items[0];
  if (!c) notFound();
  const parts: [string, string][] = [["The problem", c.problem], ["Our approach", c.approach], ["Method", c.methodology], ["What we found", c.findings], ["What we recommended", c.recommendations]];
  return (
    <article>
      <header className="surface-lime pt-40 pb-16 lg:pt-52"><div className="shell"><p className="text-lg font-semibold">{c.client_label}, {verticalNames[c.vertical]}</p><h1 className="heading mt-4 max-w-[18ch] text-[clamp(2.5rem,6.4vw,6.5rem)]">{c.title}</h1></div></header>
      <div className="shell py-16 lg:py-24">
        {parts.map(([title, text]) => <section key={title} className="grid gap-4 border-t-2 py-8 lg:grid-cols-[1fr_2fr]"><h2 className="heading text-3xl">{title}</h2><p className="max-w-[64ch] text-lg whitespace-pre-line">{text}</p></section>)}
        <section className="surface-ink mt-8 rounded-panel p-8 lg:p-12"><h2 className="heading text-3xl text-lime">Outcome</h2><p className="mt-4 max-w-[64ch] text-lg whitespace-pre-line">{c.outcomes ?? "Not measured, so we make no claim about it."}</p>{c.outcomes_evidence && <p className="mt-4 max-w-[64ch]">How we know: {c.outcomes_evidence}</p>}</section>
        <p className="mt-12"><TransitionLink href="/work" className="link">All work</TransitionLink></p>
      </div>
    </article>
  );
}
