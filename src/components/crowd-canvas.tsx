"use client";
import { useEffect, useRef } from "react";
import { Crowd, type Formation } from "@/lib/crowd";
import { useMotionOn } from "@/lib/motion-preference";

type Props = { formation: Formation; count: number; colour: string; accent: string; className?: string };

export function CrowdCanvas({ formation, count, colour, accent, className }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const crowd = useRef<Crowd>(null);
  const current = useRef(formation);
  const animate = useMotionOn();

  useEffect(() => {
    const canvas = ref.current!;
    const small = window.innerWidth < 768;
    const c = new Crowd(canvas, { formation: current.current, count: small ? Math.round(count * 0.45) : count, colour, accent, animate });
    crowd.current = c;
    let visible = false;
    const sync = () => (visible && !document.hidden ? c.start() : c.stop());
    const seen = new IntersectionObserver(([e]) => { visible = Boolean(e?.isIntersecting); sync(); });
    const sized = new ResizeObserver(() => c.resize());
    const move = (e: PointerEvent) => c.point(e.clientX, e.clientY);
    const leave = () => c.leave();
    seen.observe(canvas); sized.observe(canvas);
    document.addEventListener("visibilitychange", sync);
    if (animate) {
      window.addEventListener("pointermove", move, { passive: true });
      document.documentElement.addEventListener("pointerleave", leave);
    }
    return () => {
      c.stop(); seen.disconnect(); sized.disconnect();
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, [count, colour, accent, animate]);

  useEffect(() => { current.current = formation; crowd.current?.setFormation(formation); }, [formation]);

  return <canvas ref={ref} aria-hidden="true" className={className} />;
}
