"use client";
import { useEffect, useRef } from "react";
import { useMotionOn } from "@/lib/motion-preference";
import { TransitionLink } from "./transition-link";

// Size and resting place are percentages of the field, so the still layout
// is a composition in its own right.
const words = [
  { label: "Behaviour", href: "/about", x: 34, y: 33, d: 46, tone: "bg-blue text-paper" },
  { label: "Trust", href: "/brand-intelligence", x: 78, y: 24, d: 30, tone: "bg-lime text-ink" },
  { label: "People", href: "/people-intelligence", x: 71, y: 62, d: 35, tone: "bg-ink text-paper" },
  { label: "Motive", href: "/human-research", x: 23, y: 76, d: 33, tone: "bg-lime text-ink" },
  { label: "Data", href: "/insights", x: 52, y: 86, d: 22, tone: "bg-blue text-paper" },
  { label: "Perception", href: "/brand-intelligence", x: 88, y: 88, d: 24, tone: "border-2 border-ink bg-white/60 text-ink" },
];
const spheres = [{ x: 8, y: 12, d: 9 }, { x: 58, y: 10, d: 7 }, { x: 93, y: 45, d: 8 }, { x: 5, y: 52, d: 6 }];

/** Drifting, colliding words. Drag and throw them, or follow one. A bubble
 *  holds still under the pointer or focus so it is always easy to click. */
export function Bubbles() {
  const field = useRef<HTMLUListElement>(null);
  const on = useMotionOn();

  useEffect(() => {
    const el = field.current!;
    if (!on) return;
    const items = [...el.children] as HTMLElement[];
    let w = el.clientWidth, h = el.clientHeight, frame = 0, visible = false;
    const all = [...words, ...spheres];
    const b = all.map((s, i) => ({ x: (s.x / 100) * w, y: (s.y / 100) * h, vx: Math.cos(i * 2.4) * 0.5, vy: Math.sin(i * 2.4) * 0.5, r: (s.d / 200) * w, held: false }));
    let drag: { i: number; dx: number; dy: number; sx: number; sy: number; moved: boolean } | null = null;

    const tick = () => {
      b.forEach((p, i) => {
        if (drag?.i === i) return;
        if (p.held) { p.vx *= 0.8; p.vy *= 0.8; }
        else {
          const speed = Math.hypot(p.vx, p.vy) || 1, cruise = 0.45;
          const ease = 1 + (cruise / speed - 1) * 0.02;
          p.vx *= ease; p.vy *= ease;
        }
        p.x += p.vx; p.y += p.vy;
        if (p.x < p.r) { p.x = p.r; p.vx = Math.abs(p.vx); } else if (p.x > w - p.r) { p.x = w - p.r; p.vx = -Math.abs(p.vx); }
        if (p.y < p.r) { p.y = p.r; p.vy = Math.abs(p.vy); } else if (p.y > h - p.r) { p.y = h - p.r; p.vy = -Math.abs(p.vy); }
      });
      for (let i = 0; i < b.length; i++) for (let j = i + 1; j < b.length; j++) {
        const p = b[i]!, q = b[j]!, dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1, gap = p.r + q.r - d;
        if (gap <= 0) continue;
        const nx = dx / d, ny = dy / d, fixedP = p.held || drag?.i === i, fixedQ = q.held || drag?.i === j;
        const share = fixedP ? 0 : fixedQ ? 1 : 0.5;
        p.x -= nx * gap * share * 0.3; p.y -= ny * gap * share * 0.3; q.x += nx * gap * (1 - share) * 0.3; q.y += ny * gap * (1 - share) * 0.3;
        const rel = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny;
        if (rel < 0) { p.vx += rel * nx * share * 2; p.vy += rel * ny * share * 2; q.vx -= rel * nx * (1 - share) * 2; q.vy -= rel * ny * (1 - share) * 2; }
      }
      items.forEach((item, i) => { const p = b[i]!, s = all[i]!; item.style.transform = `translate(calc(-50% + ${(p.x - (s.x / 100) * w).toFixed(1)}px), calc(-50% + ${(p.y - (s.y / 100) * h).toFixed(1)}px))`; });
      frame = requestAnimationFrame(tick);
    };
    const sync = () => { cancelAnimationFrame(frame); if (visible && !document.hidden) frame = requestAnimationFrame(tick); };
    const index = (e: Event) => items.findIndex((n) => n.contains(e.target as Node));
    const over = (e: Event) => { const i = index(e); b.forEach((p, k) => (p.held = k === i && i < words.length)); };
    const out = () => b.forEach((p) => (p.held = false));
    const down = (e: PointerEvent) => {
      const i = index(e), box = el.getBoundingClientRect();
      if (i < 0 || e.pointerType !== "mouse" || e.button) return;
      drag = { i, dx: b[i]!.x - (e.clientX - box.left), dy: b[i]!.y - (e.clientY - box.top), sx: e.clientX, sy: e.clientY, moved: false };
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 6) drag.moved = true;
      if (!drag.moved) return;
      const box = el.getBoundingClientRect(), p = b[drag.i]!, x = e.clientX - box.left + drag.dx, y = e.clientY - box.top + drag.dy;
      p.vx = Math.max(-14, Math.min(14, x - p.x)); p.vy = Math.max(-14, Math.min(14, y - p.y)); p.x = x; p.y = y;
    };
    const up = () => {
      if (drag?.moved) { b[drag.i]!.held = false; el.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); }, { capture: true, once: true, signal: AbortSignal.timeout(50) }); }
      drag = null;
    };
    const noNative = (e: Event) => e.preventDefault();
    const seen = new IntersectionObserver(([e]) => { visible = Boolean(e?.isIntersecting); sync(); });
    const sized = new ResizeObserver(() => { const nw = el.clientWidth, nh = el.clientHeight; b.forEach((p, i) => { p.x *= nw / w; p.y *= nh / h; p.r = (all[i]!.d / 200) * nw; }); w = nw; h = nh; });
    seen.observe(el); sized.observe(el);
    document.addEventListener("visibilitychange", sync);
    el.addEventListener("pointerover", over); el.addEventListener("pointerleave", out); el.addEventListener("focusin", over); el.addEventListener("focusout", out);
    el.addEventListener("pointerdown", down); el.addEventListener("dragstart", noNative);
    addEventListener("pointermove", move); addEventListener("pointerup", up);
    return () => {
      cancelAnimationFrame(frame); seen.disconnect(); sized.disconnect(); items.forEach((i) => (i.style.transform = "translate(-50%, -50%)"));
      document.removeEventListener("visibilitychange", sync);
      el.removeEventListener("pointerover", over); el.removeEventListener("pointerleave", out); el.removeEventListener("focusin", over); el.removeEventListener("focusout", out);
      el.removeEventListener("pointerdown", down); el.removeEventListener("dragstart", noNative);
      removeEventListener("pointermove", move); removeEventListener("pointerup", up);
    };
  }, [on]);

  const at = (s: { x: number; y: number; d: number }) => ({ left: `${s.x}%`, top: `${s.y}%`, width: `${s.d}%`, transform: "translate(-50%, -50%)" });
  return (
    <ul ref={field} data-cursor-drag className="relative aspect-square w-full select-none [container-type:inline-size]">
      {words.map((s) => (
        <li key={s.label} className="absolute aspect-square" style={at(s)}>
          <TransitionLink href={s.href} className={`heading grid size-full place-items-center rounded-full transition-[scale] duration-500 hover:scale-105 ${s.tone}`} style={{ fontSize: `${s.d * 0.135}cqw` }}>{s.label}</TransitionLink>
        </li>
      ))}
      {spheres.map((s) => (
        <li key={`${s.x}-${s.y}`} aria-hidden="true" className="absolute aspect-square" style={at(s)}>
          <span className="block size-full rounded-full bg-blue/25" />
        </li>
      ))}
    </ul>
  );
}
