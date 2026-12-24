export const publicationKinds = {
  article: "Article",
  paper: "Research paper",
  industry_report: "Industry report",
  data_story: "Data story",
  summary: "Research summary",
} as const;
export type PublicationKind = keyof typeof publicationKinds;

export const verticalNames = {
  people: "People Intelligence",
  research: "Human Research",
  brand: "Brand Intelligence",
} as const;
export type Vertical = keyof typeof verticalNames;

export type Filters = { q?: string; kind?: PublicationKind; vertical?: Vertical };

type Params = Record<string, string | string[] | undefined>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/** Unknown values are dropped, so a stale or hand-edited link still works. */
export function parseFilters(params: Params): Filters {
  const q = first(params.q)?.trim().slice(0, 100);
  const kind = first(params.kind);
  const vertical = first(params.vertical);
  return {
    ...(q ? { q } : {}),
    ...(kind && Object.hasOwn(publicationKinds, kind) ? { kind: kind as PublicationKind } : {}),
    ...(vertical && Object.hasOwn(verticalNames, vertical) ? { vertical: vertical as Vertical } : {}),
  };
}

export const formatDate = (d: Date | string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" }).format(new Date(d));
