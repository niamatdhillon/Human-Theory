import Image from "next/image";
import { founders } from "@/lib/founders";

const looks = [
  { stage: "surface-lime", name: "text-blue", surname: "text-ink", photo: "w-[88%]" },
  { stage: "surface-blue", name: "text-lime", surname: "text-paper", photo: "w-[106%]" },
];

/** Each founder stands in front of their own name. */
export function Founders() {
  return (
    <section aria-labelledby="founders" className="shell pb-28 lg:pb-40">
      <div className="mb-12 grid items-end gap-6 lg:grid-cols-[1.6fr_1fr]">
        <h2 id="founders" className="display text-[clamp(2.6rem,8vw,8.5rem)]">Who’s <span className="serif text-[1.15em] text-blue">asking?</span></h2>
        <p className="max-w-[40ch] text-lg lg:text-xl">One of us studies data. The other studies minds. Human Theory is what happens when they share a desk.</p>
      </div>
      <ul className="grid gap-x-3 gap-y-14 lg:grid-cols-2">
        {founders.map((f, i) => {
          const look = looks[i % looks.length]!;
          return (
            <li key={f.first} className={i % 2 ? "lg:mt-28" : ""}>
              <div className={`${look.stage} @container relative isolate flex aspect-square items-end justify-center overflow-hidden rounded-panel`}>
                <h3 className="absolute inset-x-0 top-[5%] -z-10 text-center">
                  <span className={`display block text-[18.5cqw] ${look.name}`}>{f.first}</span>{" "}
                  <span className={`serif absolute top-[94%] left-[6%] text-[12cqw] ${look.surname}`}>{f.last}</span>
                </h3>
                <Image {...f.photo} alt={f.photo.alt} sizes="(min-width: 64rem) 46vw, 94vw" className={`h-auto max-w-none ${look.photo}`} />
              </div>
              <div className="grid gap-6 px-2 pt-7">
                <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1"><p className="heading text-2xl">{f.role}</p><p className="serif text-2xl text-blue">{f.focus}</p></div>
                {f.quote && <figure className="border-t-2 pt-6"><blockquote className="serif text-[clamp(1.7rem,2.5vw,2.4rem)] leading-tight">“{f.quote.text}”</blockquote><figcaption className="mt-3">{f.quote.by}</figcaption></figure>}
                <div className={`grid max-w-[68ch] gap-5 text-lg ${f.quote ? "" : "border-t-2 pt-6"}`}>{f.biography.map((text, n) => <p key={text} className={n === 0 ? "text-xl font-semibold" : ""}>{text}</p>)}</div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
