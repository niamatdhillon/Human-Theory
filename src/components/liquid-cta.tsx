"use client";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef } from "react";
import { useMotionOn } from "@/lib/motion-preference";
import { TransitionLink } from "./transition-link";

/** A lime form with an arm. The gooey join is an SVG filter over two plain
 *  shapes, and the hand reaches for the mouse. */
export function LiquidCta({ title, text, href = "/contact", action }: { title: React.ReactNode; text: string; href?: string; action: string }) {
  const root = useRef<HTMLDivElement>(null);
  const on = useMotionOn();
  useEffect(() => {
    const el = root.current!;
    if (!on) return;
    const now = { x: 0, y: 0 }, want = { x: 0, y: 0 };
    let frame = 0;
    const tick = () => {
      now.x += (want.x - now.x) * 0.12; now.y += (want.y - now.y) * 0.12;
      el.style.setProperty("--hx", `${now.x.toFixed(1)}px`); el.style.setProperty("--hy", `${now.y.toFixed(1)}px`);
      frame = Math.hypot(want.x - now.x, want.y - now.y) > 0.2 ? requestAnimationFrame(tick) : 0;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const b = el.querySelector("[data-hand]")!.getBoundingClientRect();
      const dx = e.clientX - (b.left + b.width / 2 - now.x), dy = e.clientY - (b.top + b.height / 2 - now.y), d = Math.hypot(dx, dy) || 1, k = Math.min(d * 0.22, 46);
      want.x = (dx / d) * k; want.y = (dy / d) * k; frame ||= requestAnimationFrame(tick);
    };
    const leave = () => { want.x = want.y = 0; frame ||= requestAnimationFrame(tick); };
    el.addEventListener("pointermove", move); el.addEventListener("pointerleave", leave);
    return () => { cancelAnimationFrame(frame); el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); el.style.removeProperty("--hx"); el.style.removeProperty("--hy"); };
  }, [on]);

  const hand = "absolute right-[4%] bottom-0 size-40 rounded-full sm:size-52 lg:right-[7%] lg:size-64";
  const reach = { transform: "translate(var(--hx, 0px), var(--hy, 0px))" };
  return (
    <div ref={root} className="relative pb-28 lg:pb-32">
      <svg aria-hidden="true" className="absolute size-0"><filter id="goo" x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB"><feGaussianBlur in="SourceGraphic" stdDeviation="16" /><feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 26 -11" /></filter></svg>
      <div aria-hidden="true" className="absolute inset-0 [filter:url(#goo)]">
        <div className="absolute inset-x-0 top-0 bottom-28 rounded-[clamp(2.5rem,6vw,6rem)] bg-lime lg:bottom-32" />
        <div className={`${hand} bg-lime`} style={reach} />
      </div>
      <div className="relative p-[clamp(1.75rem,5vw,5rem)] pb-20 text-ink lg:pb-24">
        <h2 className="display text-[clamp(2.5rem,8.2vw,8.75rem)]">{title}</h2>
        <p className="mt-6 max-w-[42ch] text-lg lg:text-xl">{text}</p>
      </div>
      <TransitionLink data-hand href={href} className={`${hand} group grid place-items-center p-3`} style={reach}>
        <span className="surface-blue grid size-full place-items-center content-center gap-1 rounded-full p-4 text-center transition-colors group-hover:bg-ink">
          <ArrowUpRight aria-hidden="true" className="size-8 transition-transform duration-500 group-hover:rotate-45 lg:size-12" />
          <span className="heading text-sm sm:text-lg lg:text-xl">{action}</span>
        </span>
      </TransitionLink>
    </div>
  );
}
