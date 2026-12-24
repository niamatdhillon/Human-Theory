"use client";
import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { verticalList } from "@/lib/content";
import { Glyph } from "./glyph";
import { TransitionLink } from "./transition-link";

const look = {
  people: { tone: "surface-blue", bg: "var(--color-blue)", accent: "var(--color-lime)" },
  research: { tone: "surface-lime", bg: "var(--color-lime)", accent: "var(--color-blue)" },
  brand: { tone: "surface-ink", bg: "var(--color-ink)", accent: "var(--color-lime)" },
};

export function VerticalPanels() {
  const [open, setOpen] = useState(0);
  return (
    <ul className="panels">
      {verticalList.map((v, i) => (
        <li key={v.key} data-open={open === i} onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(i)} onFocus={() => setOpen(i)}
          className={`panel ${look[v.key].tone} relative overflow-hidden rounded-panel`} style={{ "--glyph-bg": look[v.key].bg } as React.CSSProperties}>
          <TransitionLink href={v.href} className="group flex h-full min-h-[30rem] flex-col rounded-panel p-6 focus-visible:-outline-offset-8 sm:p-8">
            <div>
              <h3 className="heading max-w-[8ch] text-[clamp(1.9rem,2.6vw,3rem)]">{v.name}</h3>
              <span className="absolute right-6 bottom-6 grid size-12 sm:right-8 sm:bottom-8 place-items-center rounded-full border-2 border-current transition-transform duration-500 group-hover:rotate-45"><ArrowUpRight aria-hidden="true" /></span>
            </div>
            <Glyph vertical={v.key} accent={look[v.key].accent} className="pointer-events-none mx-auto my-4 min-h-0 w-full max-w-80 flex-1" />
            <p className="serif text-[clamp(1.9rem,2.5vw,2.75rem)] lg:min-h-[2.9em] lg:max-w-[12ch] lg:content-end">{v.question}</p>
            <div className="panel-detail mt-4 pr-14 lg:h-28 lg:w-[38rem] lg:max-w-[46vw]">
              <p className="max-w-[44ch]">{v.summary}</p>
              <p className="mt-3 max-w-[60ch] text-[0.95rem] font-semibold">{v.areas.slice(0, 5).join(", ")} and more.</p>
            </div>
          </TransitionLink>
        </li>
      ))}
    </ul>
  );
}
