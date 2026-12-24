"use client";
import { useSyncExternalStore } from "react";

const listeners = new Set<() => void>();
const read = () => document.documentElement.dataset.motion === "on";

export const motionOn = () => typeof document !== "undefined" && read();

export function setMotion(on: boolean) {
  document.documentElement.dataset.motion = on ? "on" : "off";
  try { localStorage.setItem("ht-motion", on ? "on" : "off"); } catch { /* private mode: applies to this page only */ }
  listeners.forEach((l) => l());
}

export const useMotionOn = () =>
  useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, read, () => false);
