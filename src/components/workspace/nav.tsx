"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function WorkspaceNav({ items }: { items: { href: string; label: string }[] }) {
  const path = usePathname();
  return (
    <nav aria-label="Workspace" className="shell overflow-x-auto pb-4">
      <ul className="flex w-max gap-2 p-1">
        {items.map(({ href, label }) => {
          const here = href === "/workspace" ? path === href : path.startsWith(href);
          return <li key={href}><Link href={href} aria-current={here ? "page" : undefined} className={`block rounded-full px-4 py-2 font-semibold transition-colors ${here ? "bg-lime text-ink" : "border-paper/30 hover:bg-paper hover:text-ink"}`}>{label}</Link></li>;
        })}
      </ul>
    </nav>
  );
}
