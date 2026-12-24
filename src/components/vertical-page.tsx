import { Plus } from "lucide-react";
import type { ReactNode } from "react";
import type { VerticalContent } from "@/lib/content";
import { Glyph } from "./glyph";
import { LiquidCta } from "./liquid-cta";

const look = {
  people: { hero: "surface-blue", bg: "var(--color-blue)", accent: "var(--color-lime)", title: "text-lime", pile: "surface-lime", pill: "surface-ink", other: "surface-blue", main: "var(--color-ink)", contact: "consulting" },
  research: { hero: "surface-lime", bg: "var(--color-lime)", accent: "var(--color-blue)", title: "text-blue", pile: "surface-ink", pill: "surface-lime", other: "surface-paper", main: "currentColor", contact: "research" },
  brand: { hero: "surface-ink", bg: "var(--color-ink)", accent: "var(--color-lime)", title: "text-lime", pile: "surface-blue", pill: "surface-paper", other: "surface-lime", main: "var(--color-blue)", contact: "consulting" },
};
const tilt = [-4, 3, -2, 4, -3, 2, 3, -4, 2, -3];

export function VerticalPage({ v, children }: { v: VerticalContent; children?: ReactNode }) {
  const s = look[v.key];
  const [first, ...rest] = v.name.split(" ");
  return (
    <>
      <section className={`${s.hero} relative overflow-hidden`} style={{ "--glyph-bg": s.bg } as React.CSSProperties}>
        <div className="shell relative grid min-h-[92svh] content-end gap-y-10 pt-36 pb-16">
          <Glyph vertical={v.key} accent={s.accent} main={s.main} className="parallax absolute top-20 right-[-14%] w-[72vw] sm:right-[-4%] sm:w-[min(48vw,86svh)]" />
          <h1 className="relative mt-[44vw] sm:mt-[18svh]">
            <span className="display line text-[clamp(3rem,12.4vw,14.5rem)]"><span>{first}</span></span>
            <span className={`serif line text-[clamp(3.3rem,13vw,15rem)] ${s.title}`} style={{ "--d": ".12s" } as React.CSSProperties}><span className="pb-[0.1em]">{rest.join(" ")}</span></span>
          </h1>
          <p className="relative max-w-[46ch] text-xl leading-snug font-medium lg:text-2xl">{v.lead}</p>
        </div>
      </section>

      <section aria-labelledby="starters" className="shell py-28 lg:py-40">
        <h2 id="starters" className="heading mb-10 text-2xl lg:text-3xl">Questions worth starting with</h2>
        <ul className="grid gap-10 lg:gap-14">
          {v.starters.map((q, i) => <li key={q} className={`reveal serif max-w-[20ch] text-[clamp(2.3rem,5.6vw,6rem)] ${i === 1 ? "text-blue lg:ml-auto lg:text-right" : i === 2 ? "lg:ml-[14%]" : ""}`}>{q}</li>)}
        </ul>
      </section>

      <section aria-labelledby="areas" className={`${s.pile} mx-3 overflow-hidden rounded-panel pt-16`}>
        <h2 id="areas" className="display shell mb-16 text-[clamp(2.4rem,7vw,7.5rem)]">What we<br />look at</h2>
        <ul className="pile serif px-4 pb-6 text-[clamp(1.5rem,3.1vw,3.2rem)]">
          {v.areas.map((a, i) => <li key={a} className={i % 3 === 1 ? s.other : s.pill} style={{ "--r": `${tilt[i % tilt.length]}deg` } as React.CSSProperties}>{a}</li>)}
        </ul>
      </section>

      <section id="method" aria-labelledby="method-title" className="shell grid gap-12 py-28 lg:grid-cols-[1fr_1.5fr] lg:py-40">
        <h2 id="method-title" className="display text-[clamp(2.4rem,5vw,5rem)] lg:sticky lg:top-28 lg:self-start">How we <span className="serif block text-[1.2em] text-blue">go about it</span></h2>
        <ol className="grid gap-12">
          {v.method.map((m) => <li key={m.title} className="reveal border-t-2 pt-5"><h3 className="heading text-[clamp(1.7rem,3vw,2.8rem)]">{m.title}</h3><p className="mt-3 max-w-[52ch] text-lg lg:text-xl">{m.text}</p></li>)}
        </ol>
      </section>

      {children}

      <section aria-labelledby="deliverables" className="shell grid gap-12 pb-28 lg:grid-cols-[1.5fr_1fr] lg:pb-40">
        <div>
          <h2 id="deliverables" className="display mb-10 text-[clamp(2.4rem,5vw,5rem)]">What you <span className="serif text-[1.2em] text-blue">could get</span></h2>
          {v.deliverables.map((d, i) => (
            <details key={d.title} name="deliverables" open={i === 0} className="acc">
              <summary><h3 className="heading text-[clamp(1.3rem,2.2vw,2rem)]">{d.title}</h3><Plus aria-hidden="true" strokeWidth={2.5} /></summary>
              <p className="max-w-[54ch] pb-6 text-lg">{d.text}</p>
            </details>
          ))}
        </div>
        <aside className="surface-ink self-end rounded-[clamp(2rem,4vw,4rem)] rounded-bl-none p-8 lg:p-10">
          <h2 className="serif text-[clamp(2.2rem,3.4vw,3.6rem)] text-lime">{v.limit.title}</h2>
          <p className="mt-5 text-lg">{v.limit.text}</p>
        </aside>
      </section>

      <section className="surface-blue px-3 pt-3 pb-10">
        <LiquidCta title={v.key === "research" ? <>Got a<br />question?</> : <>Your turn<br />to ask.</>} action={v.cta} href={`/contact?about=${s.contact}&vertical=${v.key}`} text="Tell us what you’re trying to understand. A rough question is a good place to begin." />
      </section>
    </>
  );
}
