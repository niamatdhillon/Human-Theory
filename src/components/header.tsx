"use client";
import { AnimatePresence, motion } from "motion/react";
import { Menu, Pause, Play, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { navigation, tagline } from "@/lib/content";
import { setMotion, useMotionOn } from "@/lib/motion-preference";
import { TransitionLink } from "./transition-link";
import { Watcher } from "./watcher";

export function Logo() {
  return (
    <TransitionLink href="/" aria-label="Human Theory, home" className="heading flex text-[0.8rem] uppercase sm:text-[1.05rem]">
      <span className="surface-ink rounded-full rounded-br-none px-3 py-4 sm:px-4 sm:py-3.5">Human</span>
      <span className="surface-lime -ml-1 rounded-full rounded-tl-none px-3 py-4 sm:px-4 sm:py-3.5">Theory</span>
    </TransitionLink>
  );
}

export function Header() {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const on = useMotionOn();
  const toggle = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (!open) return;
    const page = document.getElementById("page")!, button = toggle.current;
    page.inert = true;
    document.body.style.overflow = "hidden";
    list.current?.querySelector("a")?.focus();
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    addEventListener("keydown", key);
    return () => { page.inert = false; document.body.style.overflow = ""; removeEventListener("keydown", key); button?.focus({ preventScroll: true }); };
  }, [open]);

  return (
    <header>
      <div className="pointer-events-none fixed inset-x-0 top-0 z-50">
        <div className="shell flex items-center justify-between pt-4 *:pointer-events-auto">
          <Logo />
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setMotion(!on)} aria-label={on ? "Pause motion" : "Play motion"} title={on ? "Pause motion" : "Play motion"}
              className="surface-ink grid size-12 place-items-center rounded-full transition-colors hover:bg-lime hover:text-ink">
              {on ? <Pause aria-hidden="true" size={18} strokeWidth={2.5} /> : <Play aria-hidden="true" size={18} strokeWidth={2.5} />}
            </button>
            <button ref={toggle} type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="menu"
              className="surface-ink heading flex h-12 items-center gap-2 rounded-full px-4 sm:px-5 transition-colors hover:bg-lime hover:text-ink">
              {open ? "Close" : "Menu"}{open ? <X aria-hidden="true" size={20} /> : <Menu aria-hidden="true" size={20} />}
            </button>
          </div>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div id="menu" className="surface-blue fixed inset-0 z-40 overflow-y-auto"
            initial={on ? { clipPath: "circle(0% at calc(100% - 6rem) 2.5rem)" } : false}
            animate={{ clipPath: "circle(150% at calc(100% - 6rem) 2.5rem)" }}
            exit={on ? { clipPath: "circle(0% at calc(100% - 6rem) 2.5rem)" } : { opacity: 0, transition: { duration: 0 } }}
            transition={{ duration: 0.7, ease: [0.6, 0, 0.2, 1] }}>
            <nav aria-label="Main" className="shell flex min-h-full items-center pt-24 pb-8">
              <ul ref={list} className="relative z-10 grid gap-[0.7vh]">
                {navigation.map((item, i) => (
                  <motion.li key={item.href} initial={on ? { x: -60, opacity: 0 } : false} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.12 + i * 0.035, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}>
                    <TransitionLink href={item.href} onClick={() => setOpen(false)} aria-current={path === item.href ? "page" : undefined}
                      className="display group flex w-fit items-center gap-[0.25em] rounded-2xl py-[0.06em] text-[clamp(1.2rem,min(7.2vh,5.6vw),4.6rem)] transition-colors hover:text-lime aria-[current=page]:text-lime">
                      <span className="inline-block size-0 rounded-full bg-lime transition-all duration-500 group-hover:size-[0.5em] group-focus-visible:size-[0.5em] group-aria-[current=page]:size-[0.5em]" />
                      {item.label}
                    </TransitionLink>
                  </motion.li>
                ))}
              </ul>
              <Watcher className="absolute right-[4vw] bottom-[6vh] hidden w-[min(32vw,28rem)] lg:block" />
              <p className="serif absolute right-[6vw] top-28 hidden text-4xl lg:block">{tagline}</p>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
