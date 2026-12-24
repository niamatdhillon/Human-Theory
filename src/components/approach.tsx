"use client";
import { useEffect, useRef, useState } from "react";
import { approach } from "@/lib/content";
import { CrowdCanvas } from "./crowd-canvas";

/** Scroll moves the crowd through the five steps. Each step is also a button. */
export function Approach() {
  const section = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState<0 | 1 | 2 | 3 | 4>(0);

  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      const box = section.current!.getBoundingClientRect(), track = box.height - innerHeight;
      if (track < innerHeight) return; // not a scroll sequence: motion is off
      const progress = Math.min(Math.max(-box.top / track, 0), 0.999);
      setStage(Math.floor(progress * 5) as 0 | 1 | 2 | 3 | 4);
    };
    const scroll = () => { frame ||= requestAnimationFrame(read); };
    addEventListener("scroll", scroll, { passive: true });
    return () => { removeEventListener("scroll", scroll); cancelAnimationFrame(frame); };
  }, []);

  const jump = (i: 0 | 1 | 2 | 3 | 4) => {
    const el = section.current!, track = el.offsetHeight - innerHeight;
    if (track < innerHeight) return setStage(i);
    scrollTo({ top: el.getBoundingClientRect().top + scrollY + track * ((i + 0.5) / 5), behavior: "smooth" });
  };

  return (
    <section aria-labelledby="approach" className="surface-ink">
      <div ref={section} className="stages h-[420vh]">
        <div className="sticky top-0 flex min-h-svh items-center overflow-hidden">
          <div className="shell grid items-center gap-x-10 pt-20 pb-8 lg:grid-cols-[1.1fr_1fr]">
            <div className="relative z-10 order-2 lg:order-1">
              <h2 id="approach" className="serif mb-5 text-[clamp(2rem,3.4vw,3.6rem)] lg:mb-10">From a crowd to a decision</h2>
              <ol>
                {approach.map((s, i) => (
                  <li key={s.title} data-active={stage === i} className="group">
                    <button type="button" onClick={() => jump(i as 0)} aria-current={stage === i ? "step" : undefined}
                      className="display block rounded-xl py-[0.08em] text-left text-[clamp(1.9rem,min(5.4vw,9vh),5.6rem)] text-paper/45 transition-colors duration-500 group-data-[active=true]:text-lime hover:text-paper">{s.title}</button>
                    <div className="stage-text"><p className="max-w-[38ch] text-lg"><span className="block pt-1 pb-4">{s.text}</span></p></div>
                  </li>
                ))}
              </ol>
            </div>
            <CrowdCanvas formation={stage} count={1500} colour="#f5f3ec" accent="#c9ff38" className="order-1 h-[34svh] w-full lg:order-2 lg:h-[82svh]" />
          </div>
        </div>
      </div>
    </section>
  );
}
