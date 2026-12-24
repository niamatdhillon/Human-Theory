import { navigation, tagline } from "@/lib/content";
import { TransitionLink } from "./transition-link";

export function Footer() {
  return (
    <footer className="surface-blue overflow-hidden pt-20">
      <div className="shell grid gap-12 md:grid-cols-[1.3fr_1fr]">
        <p className="serif max-w-[14ch] text-[clamp(2.6rem,5vw,5rem)]">We study people to understand business.</p>
        <nav aria-label="Footer">
          <ul className="grid grid-cols-2 gap-x-8 gap-y-3 font-semibold">
            {[...navigation, { href: "/privacy", label: "Privacy" }].map((n) => <li key={n.href}><TransitionLink className="link decoration-transparent hover:decoration-lime" href={n.href}>{n.label}</TransitionLink></li>)}
          </ul>
        </nav>
        <p className="max-w-[60ch] text-[0.95rem] md:col-span-2">Human Theory is a research and consulting venture. It isn’t a clinical psychology service and doesn’t offer diagnosis or treatment.</p>
      </div>
      <p className="sr-only">{tagline}</p>
      <p aria-hidden="true" className="display mt-14 -mb-[0.13em] text-center text-[9.1vw] whitespace-nowrap text-lime">Human Theory</p>
    </footer>
  );
}
