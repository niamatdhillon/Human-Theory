"use client";
import { useEffect, useRef } from "react";
import { useMotionOn } from "@/lib/motion-preference";

type Drop = { x: number; y: number; vx: number; vy: number; r: number; life: number };

/** Lime ink that follows a mouse. Never shown for touch, reduced motion or
 *  forced colours, and the normal cursor comes back over text fields. */
export function Cursor() {
  const ref = useRef<HTMLCanvasElement>(null);
  const on = useMotionOn();

  useEffect(() => {
    if (!on || !matchMedia("(hover: hover) and (pointer: fine)").matches || matchMedia("(forced-colors: active)").matches) return;
    const canvas = ref.current!, ctx = canvas.getContext("2d")!, root = document.documentElement;
    const mouse = { x: 0, y: 0 }, dot = { x: 0, y: 0, r: 0 };
    let mode: "idle" | "link" | "drag" | "text" = "idle", inside = false, frame = 0, drops: Drop[] = [];

    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const tick = () => {
      const px = dot.x, py = dot.y;
      dot.x += (mouse.x - dot.x) * 0.42; dot.y += (mouse.y - dot.y) * 0.42;
      const size = !inside || mode === "text" ? 0 : mode === "link" ? 21 : mode === "drag" ? 27 : 8;
      dot.r += (size - dot.r) * 0.2;
      const dx = dot.x - px, dy = dot.y - py, speed = Math.hypot(dx, dy);
      if (speed > 1.5 && mode === "idle" && inside) {
        for (let i = 0; i < Math.min(3, Math.ceil(speed / 9)); i++) {
          const k = Math.random();
          drops.push({ x: px + dx * k, y: py + dy * k, vx: dx * 0.09 + (Math.random() - 0.5) * 0.9, vy: dy * 0.09 + (Math.random() - 0.5) * 0.9, r: 2 + Math.random() * Math.min(6, 2 + speed * 0.18), life: 1 });
        }
        if (drops.length > 90) drops = drops.slice(-90);
      }
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      ctx.fillStyle = "#c9ff38";
      for (const d of drops) {
        d.x += d.vx; d.y += d.vy; d.vx *= 0.94; d.vy = d.vy * 0.94 + 0.03; d.life -= 0.026;
        const r = d.r * d.life;
        if (r > 0.2) { ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, 7); ctx.fill(); }
      }
      drops = drops.filter((d) => d.life > 0);
      if (dot.r > 0.4) {
        ctx.save(); ctx.translate(dot.x, dot.y); ctx.rotate(Math.atan2(dy, dx));
        const stretch = 1 + Math.min(speed / 45, 0.7);
        ctx.beginPath(); ctx.ellipse(0, 0, dot.r * stretch, dot.r / stretch, 0, 0, 7);
        ctx.globalAlpha = mode === "idle" ? 1 : 0.35; ctx.fill(); ctx.globalAlpha = 1;
        ctx.lineWidth = 2; ctx.strokeStyle = "#151515"; ctx.stroke(); ctx.restore();
        if (mode !== "idle") { ctx.beginPath(); ctx.arc(mouse.x, mouse.y, 4, 0, 7); ctx.fill(); ctx.stroke(); }
      }
      const settled = !drops.length && speed < 0.05 && Math.abs(size - dot.r) < 0.1;
      frame = settled ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => { if (!frame) frame = requestAnimationFrame(tick); };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (!inside) { dot.x = e.clientX; dot.y = e.clientY; inside = true; root.dataset.cursor = "on"; }
      mouse.x = e.clientX; mouse.y = e.clientY;
      const el = e.target instanceof Element ? e.target : null;
      mode = el?.closest("input:not([type=radio],[type=checkbox]), textarea, select") ? "text"
        : el?.closest("[data-cursor-drag]") ? "drag" : el?.closest("a, button, summary, label") ? "link" : "idle";
      wake();
    };
    const leave = () => { inside = false; wake(); };
    resize();
    addEventListener("resize", resize); addEventListener("pointermove", move, { passive: true });
    root.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame); ctx.clearRect(0, 0, innerWidth, innerHeight); delete root.dataset.cursor;
      removeEventListener("resize", resize); removeEventListener("pointermove", move); root.removeEventListener("pointerleave", leave);
    };
  }, [on]);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[100] size-full" />;
}
