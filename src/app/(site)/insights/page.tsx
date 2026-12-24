import type { Metadata } from "next";
import { FilterForm } from "@/components/filters";
import { PageHero } from "@/components/page-hero";
import { Empty, PublicationList } from "@/components/publication-list";
import { TransitionLink } from "@/components/transition-link";
import { parseFilters } from "@/lib/publications";
import { listPublications } from "@/server/publishing";

export const metadata: Metadata = { title: "Insights and publications", description: "Articles, research papers, industry reports and data stories from Human Theory." };

export default async function Insights({ searchParams }: PageProps<"/insights">) {
  const filters = parseFilters(await searchParams);
  const result = await listPublications(filters);
  const filtering = Object.keys(filters).length > 0;
  return (
    <>
      <PageHero sans="Things we" serif="found out" text="Articles, research and data stories. Where we did a study, the method comes with it." />
      <section aria-label="Publications" className="shell py-16 lg:py-24">
        <FilterForm action="/insights" filters={filters} />
        {result.ok && filtering && <p role="status" className="mb-6 font-semibold">{result.items.length === 1 ? "1 result" : `${result.items.length} results`}</p>}
        <PublicationList result={result} empty={filtering
          ? <Empty title="No matches." text="Nothing published fits that search. Try fewer words or another type."><TransitionLink href="/insights" className="link">Clear the search</TransitionLink></Empty>
          : <Empty title="Nothing published yet." text="Our first articles and studies will appear here."><TransitionLink href="/human-research" className="link">How we run research</TransitionLink></Empty>} />
      </section>
    </>
  );
}
