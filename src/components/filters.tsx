import { Search } from "lucide-react";
import Form from "next/form";
import { publicationKinds, verticalNames, type Filters } from "@/lib/publications";

/** A plain GET form: results are linkable and it works without JavaScript. */
export function FilterForm({ action, filters, withVertical = true }: { action: string; filters: Filters; withVertical?: boolean }) {
  return (
    <Form action={action} scroll={false} role="search" className="mb-10 grid items-end gap-4 md:grid-cols-[2fr_1fr_1fr_auto]">
      <label className="grid gap-2 font-semibold">Search<input className="field" type="search" name="q" defaultValue={filters.q} maxLength={100} /></label>
      <label className="grid gap-2 font-semibold">Type
        <select className="field" name="kind" defaultValue={filters.kind ?? ""}><option value="">All types</option>{Object.entries(publicationKinds).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select>
      </label>
      {withVertical && <label className="grid gap-2 font-semibold">Area
        <select className="field" name="vertical" defaultValue={filters.vertical ?? ""}><option value="">All areas</option>{Object.entries(verticalNames).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select>
      </label>}
      <button className="btn btn-blue"><Search aria-hidden="true" size={20} />Search</button>
    </Form>
  );
}
