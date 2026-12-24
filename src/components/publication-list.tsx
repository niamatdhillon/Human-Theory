import { formatDate, publicationKinds, verticalNames } from "@/lib/publications";
import type { Loaded, PublicationCard } from "@/server/publishing";
import { TransitionLink } from "./transition-link";

export function Empty({ title, text, children }: { title: string; text: string; children?: React.ReactNode }) {
  return (
    <div className="rounded-panel border-2 border-dashed border-current p-[clamp(1.75rem,4vw,3.5rem)]">
      <p className="serif text-[clamp(1.9rem,3.6vw,3.4rem)]">{title}</p>
      <p className="mt-4 max-w-[52ch] text-lg">{text}</p>
      {children && <div className="mt-6">{children}</div>}
    </div>
  );
}
export const Unavailable = ({ what }: { what: string }) => <Empty title="We can’t load this right now" text={`${what} couldn’t be loaded. Try again in a few minutes.`} />;

const tones = ["surface-blue", "surface-lime", "surface-ink"];

export function PublicationList({ result, empty }: { result: Loaded<PublicationCard>; empty: React.ReactNode }) {
  if (!result.ok) return <Unavailable what="Publications" />;
  if (!result.items.length) return empty;
  return (
    <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
      {result.items.map((p, i) => (
        <li key={p.slug} className={i % 5 === 0 ? "md:col-span-2" : ""}>
          <TransitionLink href={`/insights/${p.slug}`} className={`${tones[i % 3]} group flex h-full min-h-72 flex-col justify-between gap-10 rounded-panel p-7 transition-[border-radius] duration-500 hover:rounded-[5rem_1rem] lg:p-9`}>
            <p className="font-semibold">{publicationKinds[p.kind]}{p.vertical && ` in ${verticalNames[p.vertical]}`}</p>
            <div>
              <h3 className="heading text-[clamp(1.5rem,2.4vw,2.4rem)]">{p.title}</h3>
              {p.standfirst && <p className="mt-3 max-w-[58ch]">{p.standfirst}</p>}
              <p className="mt-5 text-[0.95rem]"><time dateTime={new Date(p.published_at).toISOString()}>{formatDate(p.published_at)}</time></p>
            </div>
          </TransitionLink>
        </li>
      ))}
    </ul>
  );
}
