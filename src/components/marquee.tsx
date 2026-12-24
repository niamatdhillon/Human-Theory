import { burst } from "@/lib/burst";

const star = burst(9, 0.5, 3, 40);

export function Marquee({ items, className = "" }: { items: string[]; className?: string }) {
  return (
    <div className={`surface-lime relative z-10 overflow-hidden py-4 ${className}`}>
      <p className="sr-only">{items.join(", ")}</p>
      <div aria-hidden="true" className="marquee flex">
        <div className="heading flex w-max shrink-0 text-[clamp(1.4rem,2.6vw,2.4rem)] uppercase">
          {[0, 1, 2, 3].map((copy) => items.map((item) => (
            <span key={`${copy}${item}`} className="flex items-center whitespace-nowrap px-5">{item}<svg viewBox="0 0 40 40" className="ml-10 w-[1em] fill-blue"><polygon points={star} /></svg></span>
          )))}
        </div>
      </div>
    </div>
  );
}
