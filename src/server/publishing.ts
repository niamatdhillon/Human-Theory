import "server-only";
import type { Filters, PublicationKind, Vertical } from "@/lib/publications";
import { asVisitor, databaseConfigured, type Query } from "./db";

export type PublicationCard = {
  slug: string; kind: PublicationKind; vertical: Vertical | null; title: string; standfirst: string; published_at: Date;
};
export type Publication = PublicationCard & {
  body: string; authors: string[]; sample_size: number | null; method: string | null; limitations: string | null;
};
export type CaseStudy = {
  slug: string; client_label: string; vertical: Vertical; title: string; problem: string; approach: string; methodology: string;
  findings: string; recommendations: string; outcomes: string | null; outcomes_evidence: string | null;
};
export type ListedStudy = {
  id: string; title: string; vertical: Vertical; status: string; public_summary: string;
  ethics_status: string; ethics_body: string | null; ethics_reference: string | null;
};
/** `unavailable` is kept apart from an empty list: "nothing yet" and "cannot tell" are different claims. */
export type Loaded<T> = { ok: true; items: T[] } | { ok: false };

async function load<T>(fn: (q: Query) => Promise<T[]>): Promise<Loaded<T>> {
  if (!databaseConfigured()) return { ok: false };
  try {
    return { ok: true, items: await asVisitor(fn) };
  } catch (error) {
    console.error("Could not load published work", error);
    return { ok: false };
  }
}

const card = "slug, kind, vertical, title, standfirst, published_at";

export const listPublications = (f: Filters = {}, limit = 60) =>
  load<PublicationCard>((q) =>
    q(
      `select ${card} from publications
       where status = 'published'
         and ($1::text is null or search @@ websearch_to_tsquery('english', $1))
         and ($2::text is null or kind = $2)
         and ($3::text is null or vertical::text = $3)
       order by published_at desc limit $4`,
      [f.q ?? null, f.kind ?? null, f.vertical ?? null, limit]));

export const getPublication = (slug: string) =>
  load<Publication>((q) => q(`select ${card}, body, authors, sample_size, method, limitations from publications where status = 'published' and slug = $1`, [slug]));

const caseFields = "slug, client_label, vertical, title, problem, approach, methodology, findings, recommendations, outcomes, outcomes_evidence";
export const listCaseStudies = () =>
  load<CaseStudy>((q) => q(`select ${caseFields} from case_studies where status = 'published' order by published_at desc`));
export const getCaseStudy = (slug: string) =>
  load<CaseStudy>((q) => q(`select ${caseFields} from case_studies where status = 'published' and slug = $1`, [slug]));

export const listStudies = () => load<ListedStudy>((q) => q("select * from listed_studies order by title"));
