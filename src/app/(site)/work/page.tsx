import type { Metadata } from "next";
import { connection } from "next/server";
import { ButtonLink } from "@/components/button-link";
import { PageHero } from "@/components/page-hero";
import { Empty, Unavailable } from "@/components/publication-list";
import { TransitionLink } from "@/components/transition-link";
import { verticalNames } from "@/lib/publications";
import { listCaseStudies } from "@/server/publishing";

export const metadata: Metadata = { title: "Our work", description: "Case studies from Human Theory." };

export default async function Work() {
  await connection();
  const result = await listCaseStudies();
  return (
    <>
      <PageHero tone="surface-lime" accent="text-blue" sans="Work with" serif="the workings shown" text="What the problem was, how we studied it, what we found, and what changed if anyone measured it." />
      <section aria-label="Case studies" className="shell py-16 lg:py-24">
        {!result.ok ? <Unavailable what="Case studies" /> : result.items.length ? (
          <ul className="grid gap-3">
            {result.items.map((c) => (
              <li key={c.slug}><TransitionLink href={`/work/${c.slug}`} className="surface-ink grid gap-8 rounded-panel p-8 transition-colors duration-500 hover:bg-blue lg:grid-cols-[1fr_2fr] lg:p-12">
                <p className="font-semibold">{c.client_label}<br />{verticalNames[c.vertical]}</p><div><h2 className="heading text-[clamp(1.8rem,4vw,4rem)]">{c.title}</h2><p className="mt-4 max-w-[60ch] text-lg">{c.problem}</p></div>
              </TransitionLink></li>
            ))}
          </ul>
        ) : (
          <Empty title="No case studies yet." text="We publish work only when it’s finished and the client has agreed to share it. Outcomes appear only where they were measured.">
            <ButtonLink href="/contact?about=consulting" tone="blue">Be the first</ButtonLink>
          </Empty>
        )}
      </section>
    </>
  );
}
