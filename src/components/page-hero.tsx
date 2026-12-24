import type { ReactNode } from "react";

export function PageHero({ sans, serif, text, tone = "surface-blue", accent = "text-lime", children }: { sans: string; serif: string; text: string; tone?: string; accent?: string; children?: ReactNode }) {
  return (
    <section className={`${tone} relative overflow-hidden`}>
      <div className="shell relative pt-40 pb-16 lg:pt-52 lg:pb-24">
        <h1 className="relative z-10">
          <span className="display line text-[clamp(2.8rem,10vw,11.5rem)]"><span>{sans}</span></span>
          <span className={`serif line text-[clamp(3rem,10.6vw,12rem)] ${accent}`} style={{ "--d": ".12s" } as React.CSSProperties}><span className="pb-[0.12em]">{serif}</span></span>
        </h1>
        <p className="relative z-10 mt-8 max-w-[48ch] text-xl leading-snug font-medium lg:text-2xl">{text}</p>
        {children}
      </div>
    </section>
  );
}
