import { ArrowDown } from "lucide-react";
import { connection } from "next/server";
import { Approach } from "@/components/approach";
import { Bubbles } from "@/components/bubbles";
import { ButtonLink } from "@/components/button-link";
import { CrowdCanvas } from "@/components/crowd-canvas";
import { LiquidCta } from "@/components/liquid-cta";
import { Marquee } from "@/components/marquee";
import { Empty, PublicationList } from "@/components/publication-list";
import { TransitionLink } from "@/components/transition-link";
import { VerticalPanels } from "@/components/vertical-panels";
import { Watcher } from "@/components/watcher";
import { listPublications } from "@/server/publishing";

const delay = (d: number) => ({ "--d": `${d}s` }) as React.CSSProperties;

export default async function Home() {
  await connection();
  const latest = await listPublications({}, 4);
  return (
    <>
      <section className="surface-blue relative isolate flex min-h-svh flex-col overflow-hidden pb-14">
        <CrowdCanvas formation="orbit" count={3200} colour="#f5f3ec" accent="#c9ff38" className="absolute inset-x-0 bottom-0 -z-10 h-[52%] w-full" />
        <div className="shell flex flex-1 flex-col pt-28 lg:pt-[13vh]">
          <h1>
            <span className="display relative block text-[clamp(2.35rem,9.35vw,11.6rem)]">
              <span className="line"><span>Humans are</span></span>
              <span className="line" style={delay(0.09)}><span>complicated.</span></span>
            </span>
            <span className="serif line text-right text-[clamp(3.1rem,10.4vw,12.4rem)] text-lime" style={delay(0.24)}><span className="pr-[0.04em] pb-[0.12em]">Business is, too.</span></span>
          </h1>
          <div className="pop mt-[7vh] ml-[8vw] w-[44vw] sm:-mt-[7.5vw] sm:ml-[7vw] sm:w-[min(21vw,40vh)]"><Watcher className="w-full" /></div>
          <div className="mt-auto flex flex-wrap items-end justify-between gap-6 pt-10">
            <p className="surface-ink max-w-[25ch] rounded-[1.75rem] rounded-bl-none px-6 py-4 text-lg leading-snug font-semibold sm:text-xl">Behavioural intelligence. Human research. Business strategy.</p>
            <div className="flex items-center gap-3">
              <ButtonLink href="/contact" className="heading whitespace-nowrap text-[0.95rem] uppercase max-sm:!px-5 sm:!px-8 sm:!py-5 sm:text-xl">Let’s figure it out</ButtonLink>
              <a href="#theory" aria-label="Scroll to introduction" className="surface-paper grid size-14 place-items-center rounded-full transition-colors hover:bg-lime sm:size-16"><ArrowDown aria-hidden="true" /></a>
            </div>
          </div>
        </div>
      </section>

      <Marquee className="-my-7 w-[104%] -translate-x-[2%] -rotate-[1.6deg]" items={["People", "Motive", "Trust", "Data", "Perception", "Behaviour"]} />

      <section id="theory" className="shell grid items-center gap-x-12 gap-y-14 pt-36 pb-28 lg:grid-cols-[1.15fr_1fr] lg:pt-48 lg:pb-40">
        <div>
          <h2 className="reveal"><span className="display block text-[clamp(2.4rem,6vw,6.6rem)]">We study <span className="text-blue">people</span></span><span className="serif block text-[clamp(2.7rem,7vw,7.6rem)]">to understand business.</span></h2>
          <div className="mt-10 grid max-w-[68ch] gap-5 text-lg lg:ml-[12%] lg:text-xl">
            <p>A strategy is a guess about what people will do. So is a reorganisation, a price, a campaign and a job offer.</p>
            <p>Human Theory makes those guesses better. We combine organisational psychology, consumer research and data science to find out how people think and decide, then work out what it means for the organisation in front of us.</p>
            <p><TransitionLink href="/about" className="link">What we believe, and why</TransitionLink></p>
          </div>
        </div>
        <Bubbles />
      </section>

      <section aria-labelledby="verticals" className="px-3 pb-28 lg:pb-40">
        <h2 id="verticals" className="shell reveal mb-10 text-right"><span className="serif block text-[clamp(2.4rem,5vw,5.4rem)]">Three ways to ask</span><span className="display block text-[clamp(2.6rem,7.4vw,8.2rem)]">“But why?”</span></h2>
        <VerticalPanels />
      </section>

      <Approach />

      <section aria-labelledby="latest" className="shell py-28 lg:py-40">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <h2 id="latest" className="display text-[clamp(2.4rem,6.4vw,7rem)]">Research <span className="serif text-[1.12em] text-blue">&amp; insights</span></h2>
          {latest.ok && latest.items.length > 0 && <TransitionLink href="/insights" className="link text-lg">See everything we’ve published</TransitionLink>}
        </div>
        <PublicationList result={latest} empty={
          <Empty title="Nothing published yet." text="Our first studies and articles will appear here, each with its method, sample size and limits.">
            <TransitionLink href="/human-research" className="link">How we run research</TransitionLink>
          </Empty>} />
      </section>

      <section className="surface-blue px-3 pt-3 pb-10">
        <LiquidCta title={<>Let’s figure<br />it out.</>} action="Start a conversation" text="For organisations, brands, researchers and institutions with a question about people they can’t answer alone." />
      </section>
    </>
  );
}
