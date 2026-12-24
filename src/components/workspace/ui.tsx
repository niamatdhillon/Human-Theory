import { Plus } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

export const Title = ({ children, text, back }: { children: ReactNode; text?: ReactNode; back?: { href: string; label: string } }) => (
  <div>
    {back && <Link href={back.href} className="link mb-5 inline-block">{back.label}</Link>}
    <h1 className="heading text-[clamp(2.2rem,4vw,3.6rem)]">{children}</h1>{text && <p className="mt-3 max-w-[65ch]">{text}</p>}
  </div>
);
export const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section aria-label={title} className="grid min-w-0 content-start gap-4"><h2 className="heading text-2xl">{title}</h2>{children}</section>
);
export const Card = ({ children, className = "" }: { children: ReactNode; className?: string }) => <div className={`rounded-3xl bg-white p-6 ${className}`}>{children}</div>;
export const Add = ({ title, children, open }: { title: string; children: ReactNode; open?: boolean }) => (
  <details open={open} className="acc !border-0 rounded-3xl bg-white px-6"><summary className="heading text-xl">{title}<Plus aria-hidden="true" /></summary><div className="pb-7">{children}</div></details>
);
export const Pair = ({ children }: { children: ReactNode }) => <div className="grid gap-5 md:grid-cols-2">{children}</div>;
const strong = new Set(["Active", "New", "Published", "In progress"]);
const loud = new Set(["Urgent", "Blocked", "Overdue"]);
export const Badge = ({ children }: { children: string }) => (
  <span className={`inline-block rounded-full border-2 px-3 py-0.5 text-[0.95rem] font-semibold whitespace-nowrap ${loud.has(children) ? "border-ink bg-ink text-paper" : strong.has(children) ? "border-lime bg-lime" : "border-ink/25"}`}>{children}</span>
);
/** The scroller takes focus so a wide table can be moved from the keyboard. */
export function Table({ label, head, rows, empty }: { label: string; head: string[]; rows: { id: string; cells: ReactNode[] }[]; empty: string }) {
  if (!rows.length) return <p>{empty}</p>;
  return (
    <div tabIndex={0} role="region" aria-label={label} className="overflow-x-auto rounded-3xl bg-white px-6">
      <table className="w-full min-w-3xl text-left">
        <thead><tr className="border-b-2">{head.map((h) => <th key={h} scope="col" className="py-4 pr-6 font-bold">{h}</th>)}</tr></thead>
        <tbody>{rows.map((r) => <tr key={r.id} className="border-b border-ink/15 align-top last:border-0">{r.cells.map((c, i) => <td key={i} className="py-4 pr-6">{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}
