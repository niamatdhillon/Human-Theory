import type { Metadata } from "next";
import { FilterForm } from "@/components/filters";
import { Empty, PublicationList, Unavailable } from "@/components/publication-list";
import { TransitionLink } from "@/components/transition-link";
import { VerticalPage } from "@/components/vertical-page";
import { verticals } from "@/lib/content";
import { parseFilters } from "@/lib/publications";
import { listPublications, listStudies, type ListedStudy } from "@/server/publishing";

export const metadata: Metadata = { title: "Human Research", description: verticals.research.summary };

const ethics = (s: ListedStudy) =>
  s.ethics_status === "approved" ? `Ethics approval: ${s.ethics_body}, ${s.ethics_reference}`
    : s.ethics_status === "exempt" ? `Exempt from ethics review: ${s.ethics_body}, ${s.ethics_reference}`
    : s.ethics_status === "submitted" ? "Ethics review in progress. Not yet approved." : "No ethics approval.";

export default async function Page({ searchParams }: PageProps<"/human-research">) {
  const { q, kind } = parseFilters(await searchParams);
  const filters = { q, kind };
  const [studies, published] = await Promise.all([listStudies(), listPublications({ ...filters, vertical: "research" })]);
  const filtering = Boolean(q || kind);
  return (
    <VerticalPage v={verticals.research}>
      <section aria-labelledby="studies" className="shell pb-28 lg:pb-40">
        <h2 id="studies" className="display mb-10 text-[clamp(2.4rem,5vw,5rem)]">Studies <span className="serif text-[1.2em] text-blue">under way</span></h2>
        {!studies.ok ? <Unavailable what="Current studies" /> : studies.items.length ? (
          <ul className="grid gap-3 lg:grid-cols-2">
            {studies.items.map((s) => (
              <li key={s.id} className="surface-blue rounded-panel p-8"><h3 className="heading text-3xl">{s.title}</h3><p className="mt-4 max-w-[56ch]">{s.public_summary}</p><p className="mt-6 font-semibold text-lime">{ethics(s)}</p></li>
            ))}
          </ul>
        ) : <Empty title="No studies are open right now." text="When one is, you’ll find its purpose here, who it’s for, and whether it has been through ethics review." />}
      </section>
      <section id="explore" aria-labelledby="explore-title" className="shell pb-28 lg:pb-40">
        <h2 id="explore-title" className="display mb-10 text-[clamp(2.4rem,5vw,5rem)]">Explore <span className="serif text-[1.2em] text-blue">the research</span></h2>
        <FilterForm action="/human-research" filters={filters} withVertical={false} />
        <PublicationList result={published} empty={filtering
          ? <Empty title="No matches." text="Nothing published fits that search. Try fewer words or another type."><TransitionLink href="/human-research" className="link">Clear the search</TransitionLink></Empty>
          : <Empty title="Nothing published yet." text="Finished research will appear here with its method, sample size and limits." />} />
      </section>
    </VerticalPage>
  );
}
