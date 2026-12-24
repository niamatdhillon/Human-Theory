"use client";
import { useEffect, useRef } from "react";
import { burst } from "@/lib/burst";
import { useMotionOn } from "@/lib/motion-preference";

const shape = burst(13, 0.6, 11);

/** The starburst that studies you back. Its eyes follow the pointer. */
export function Watcher({ className, fill = "var(--color-lime)" }: { className?: string; fill?: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const on = useMotionOn();

  useEffect(() => {
    const el = svg.current!;
    const pupils = el.querySelectorAll<SVGElement>("[data-pupil]");
    const lids = el.querySelector<SVGElement>("[data-eyes]")!;
    if (!on) { pupils.forEach((p) => (p.style.transform = "")); return; }
    let frame = 0;
    const look = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const b = el.getBoundingClientRect();
        const dx = e.clientX - (b.left + b.width / 2), dy = e.clientY - (b.top + b.height / 2);
        const d = Math.hypot(dx, dy) || 1, k = Math.min(d / 25, 7.5);
        pupils.forEach((p) => (p.style.transform = `translate(${(dx / d) * k}px, ${(dy / d) * k}px)`));
      });
    };
    let timer = 0;
    const blink = () => {
      lids.animate([{ transform: "scaleY(1)" }, { transform: "scaleY(.06)" }, { transform: "scaleY(1)" }], { duration: 190 });
      timer = window.setTimeout(blink, 2600 + Math.random() * 4200);
    };
    timer = window.setTimeout(blink, 2200);
    window.addEventListener("pointermove", look, { passive: true });
    return () => { window.removeEventListener("pointermove", look); clearTimeout(timer); cancelAnimationFrame(frame); };
  }, [on]);

  return (
    <svg ref={svg} viewBox="0 0 200 200" aria-hidden="true" className={className}>
      <g className="spin"><polygon points={shape} fill={fill} strokeLinejoin="round" /></g>
      <g data-eyes style={{ transformOrigin: "100px 100px" }}>
        {[80, 120].map((x) => (
          <g key={x}>
            <ellipse cx={x} cy="100" rx="17" ry="22" fill="var(--color-white)" stroke="var(--color-ink)" strokeWidth="4" />
            <circle data-pupil cx={x} cy="100" r="8" fill="var(--color-ink)" style={{ transition: "transform .18s ease-out" }} />
          </g>
        ))}
      </g>
    </svg>
  );
}
