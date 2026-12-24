"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, use, useCallback, useEffect, useRef, type ComponentProps, type ReactNode } from "react";
import { motionOn } from "@/lib/motion-preference";

type Go = (href: string, x: number, y: number) => boolean;
const Transition = createContext<Go>(() => false);

/** The next page opens as a bubble from wherever you clicked. Browsers without
 *  view transitions, and visitors with motion off, get an ordinary navigation. */
export function TransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const path = usePathname();
  const arrived = useRef<(() => void) | null>(null);
  useEffect(() => { arrived.current?.(); arrived.current = null; }, [path]);

  const go = useCallback<Go>((href, x, y) => {
    const target = href.split(/[?#]/)[0];
    if (!motionOn() || !document.startViewTransition || target === window.location.pathname) return false;
    const root = document.documentElement.style;
    root.setProperty("--tx", `${x}px`); root.setProperty("--ty", `${y}px`);
    document.startViewTransition(() => new Promise<void>((done) => {
      arrived.current = done;
      window.setTimeout(done, 900); // a slow page must not hold the screen
      router.push(href);
    })).finished.catch(() => {});
    return true;
  }, [router]);

  return <Transition value={go}>{children}</Transition>;
}

export function TransitionLink({ href, onClick, ...rest }: Omit<ComponentProps<typeof Link>, "href"> & { href: string }) {
  const go = use(Transition);
  const at = useRef({ x: 0, y: 0 });
  return (
    <Link
      {...rest}
      href={href}
      onClick={(e) => {
        const b = e.currentTarget.getBoundingClientRect();
        at.current = e.detail ? { x: e.clientX, y: e.clientY } : { x: b.left + b.width / 2, y: b.top + b.height / 2 };
        onClick?.(e);
      }}
      onNavigate={(e) => { if (go(href, at.current.x, at.current.y)) e.preventDefault(); }}
    />
  );
}
