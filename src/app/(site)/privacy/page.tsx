import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";

export const metadata: Metadata = { title: "Privacy", description: "What this website collects, and why." };

const parts = [
  ["When you send us a message", "We store your name, email address, message, and your organisation if you give it, so that we can reply. We also record when you agreed to this."],
  ["To stop spam", "We keep a scrambled code made from your internet address, to limit how many messages one sender can post. We don’t store the address itself with your message."],
  ["What we don’t do", "This website has no advertising, no analytics and no tracking cookies. We don’t sell information or use enquiries as research data."],
  ["On your device", "If you pause or play motion, your browser remembers that choice. Signing in to the client area uses cookies that keep you signed in, and nothing else."],
  ["Your choices", "You can ask to see, correct or delete what you’ve sent us, or withdraw your consent, by sending a message through the contact form."],
  ["If you take part in a study", "Research has its own information and consent, given to you before you answer anything. This page doesn’t replace it."],
] as const;

// FOUNDERS: before launch add the registered name and address, a named privacy
// contact, and how long enquiries are kept. See docs/PRD.md.
export default function Privacy() {
  return (
    <>
      <PageHero tone="surface-ink" sans="Your data," serif="plainly" text="What this website collects, and why." />
      <div className="shell py-16 lg:py-24">{parts.map(([title, text]) => <section key={title} className="grid gap-3 border-t-2 py-8 lg:grid-cols-[1fr_2fr]"><h2 className="heading text-2xl">{title}</h2><p className="max-w-[62ch] text-lg">{text}</p></section>)}</div>
    </>
  );
}
