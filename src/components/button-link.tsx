import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { Magnetic } from "./magnetic";
import { TransitionLink } from "./transition-link";

export function ButtonLink({ href, tone = "lime", className = "", children }: { href: string; tone?: "lime" | "ink" | "blue"; className?: string; children: ReactNode }) {
  return (
    <Magnetic>
      <TransitionLink href={href} className={`btn btn-${tone} ${className}`}>
        {children}<ArrowRight aria-hidden="true" size="1.2em" strokeWidth={2.5} />
      </TransitionLink>
    </Magnetic>
  );
}
