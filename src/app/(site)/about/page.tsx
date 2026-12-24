import type { Metadata } from "next";
import { LiquidCta } from "@/components/liquid-cta";
import { PageHero } from "@/components/page-hero";
import { Watcher } from "@/components/watcher";
import { founders } from "@/lib/founders";

export const metadata: Metadata = { title: "About", description: "Why Human Theory exists, what we believe, and how we work." };

const beliefs = [
  { title: "People aren’t noise in the data.", text: "They’re the reason there is any. The odd answer is often the interesting one." },
  { title: "Ask before you advise.", text: "Confidence is cheap. We’d rather arrive with a good question than a finished answer." },
  { title: "Show the working.", text: "What we saw, what we think it means and what we’d do are three different things. We label them." },
  { title: "“We don’t know” is a finding.", text: "Sometimes the sample is too small or the answer is mixed. You should hear that from us first." },
];

export default function About() {
  return (
    <>
      <PageHero sans="People are" serif="the whole point" text="Human Theory is a behavioural intelligence and consulting venture. We sit between psychology, research, data and strategy, because that’s where the useful questions are.">
        <Watcher className="absolute right-[2%] bottom-[-12%] w-[min(40vw,30rem)] max-md:top-24 max-md:bottom-auto max-md:w-32" />
      </PageHero>
      <section className="shell grid gap-3 py-28 lg:grid-cols-12 lg:py-40">
        <div className="surface-lime rounded-panel p-8 lg:col-span-7 lg:rounded-br-none lg:p-12"><h2 className="heading text-2xl">Vision</h2><p className="serif mt-10 text-[clamp(2.2rem,4.4vw,4.6rem)]">Organisations that understand people as well as they understand their numbers.</p></div>
        <div className="surface-ink rounded-panel p-8 lg:col-span-5 lg:mt-32 lg:rounded-tl-none lg:p-12"><h2 className="heading text-2xl">Mission</h2><p className="mt-10 text-xl lg:text-2xl">To study how people think, decide and behave, and turn it into something an organisation can use.</p></div>
      </section>
      <section aria-labelledby="beliefs" className="surface-blue mx-3 rounded-panel py-20 lg:py-28">
        <div className="shell">
          <h2 id="beliefs" className="display text-[clamp(2.4rem,7vw,7.5rem)]">What we <span className="serif text-[1.15em] text-lime">believe</span></h2>
          <ul className="mt-16 grid gap-x-16 gap-y-14 md:grid-cols-2">{beliefs.map((b, i) => <li key={b.title} className={`reveal ${i % 2 ? "md:mt-20" : ""}`}><h3 className="heading text-[clamp(1.7rem,3vw,2.9rem)]">{b.title}</h3><p className="mt-4 max-w-[44ch] text-lg">{b.text}</p></li>)}</ul>
        </div>
      </section>
      <section aria-labelledby="independence" className="shell grid gap-10 py-28 lg:grid-cols-[1fr_1.3fr] lg:py-40">
        <h2 id="independence" className="serif text-[clamp(2.6rem,5.6vw,6rem)]">One practice, <span className="text-blue">three questions</span></h2>
        <div className="grid max-w-[60ch] gap-5 text-lg lg:text-xl">
          <p>People Intelligence looks inside organisations. Brand Intelligence looks at them from the outside. Human Research asks about people in general, with nobody’s logo on the question.</p>
          <p>They share methods and standards, and each makes the others better. Research stays independent: consulting clients don’t decide what we find or whether we publish it.</p>
          <p>We’re not a clinical service. We don’t diagnose, treat or assess anyone’s mental health.</p>
        </div>
      </section>
      {founders.length > 0 && (
        <section aria-labelledby="founders" className="shell pb-28 lg:pb-40">
          <h2 id="founders" className="display mb-10 text-[clamp(2.4rem,6vw,6rem)]">Who’s asking</h2>
          <ul className="grid gap-3 md:grid-cols-2">{founders.map((f) => <li key={f.name} className="surface-ink rounded-panel p-8 lg:p-12"><h3 className="heading text-4xl">{f.name}</h3><p className="mt-2 text-lime">{f.role}</p><p className="mt-6 text-lg">{f.biography}</p></li>)}</ul>
        </section>
      )}
      <section className="surface-blue px-3 pt-3 pb-10"><LiquidCta title={<>Curious?<br />Same.</>} action="Say hello" text="If you’ve got a question about people, we’d like to hear it." /></section>
    </>
  );
}
