"use client";
import { motion, useMotionValue, useSpring } from "motion/react";
import type { PointerEvent, ReactNode } from "react";
import { useMotionOn } from "@/lib/motion-preference";

/** Leans towards a nearby mouse. Touch and keyboard users see it stay put. */
export function Magnetic({ children, strength = 0.28, className }: { children: ReactNode; strength?: number; className?: string }) {
  const on = useMotionOn();
  const spring = { stiffness: 220, damping: 16, mass: 0.5 };
  const x = useSpring(useMotionValue(0), spring), y = useSpring(useMotionValue(0), spring);
  const move = (e: PointerEvent<HTMLSpanElement>) => {
    if (!on || e.pointerType !== "mouse") return;
    const b = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - b.left - b.width / 2) * strength); y.set((e.clientY - b.top - b.height / 2) * strength);
  };
  const rest = () => { x.set(0); y.set(0); };
  return (
    <span className={`inline-block ${className ?? ""}`} onPointerMove={move} onPointerLeave={rest}>
      <motion.span className="inline-block" style={{ x, y }}>{children}</motion.span>
    </span>
  );
}
