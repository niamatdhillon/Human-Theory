import type { ReactNode } from "react";
import { Cursor } from "@/components/cursor";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { TransitionProvider } from "@/components/transition-link";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <TransitionProvider>
      <a href="#main" className="btn btn-lime fixed top-3 left-3 z-[60] -translate-y-24 focus:translate-y-0">Skip to content</a>
      <Header />
      <div id="page" className="overflow-x-clip"><main id="main" tabIndex={-1} className="outline-none">{children}</main><Footer /></div>
      <Cursor />
    </TransitionProvider>
  );
}
