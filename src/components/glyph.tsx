import type { Vertical } from "@/lib/publications";
import { burst } from "@/lib/burst";

const round = (n: number) => n.toFixed(1);
const polar = (r: number, turn: number) => [round(100 + Math.cos(turn * Math.PI * 2) * r), round(100 + Math.sin(turn * Math.PI * 2) * r)] as const;

/** One drawing per vertical: people around a table, rings of evidence, an eye. */
export function Glyph({ vertical, className, main = "currentColor", accent = "var(--color-lime)" }: { vertical: Vertical; className?: string; main?: string; accent?: string }) {
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" className={className}>
      {vertical === "people" && (
        <>
          <g className="spin">
            {Array.from({ length: 8 }, (_, i) => {
              const [x, y] = polar(66, i / 8), [hx, hy] = polar(86, i / 8);
              const odd = i === 5;
              return <g key={i} fill={odd ? accent : main}><circle cx={x} cy={y} r={odd ? 23 : 19} /><circle cx={hx} cy={hy} r={odd ? 12 : 10} stroke="var(--glyph-bg)" strokeWidth="3" /></g>;
            })}
          </g>
          <circle cx="100" cy="100" r="30" fill={accent} />
        </>
      )}
      {vertical === "research" && (
        <>
          {[92, 74, 56, 38, 20].map((r, i) => (
            <g key={r} className={i % 2 ? undefined : "spin"}>
              <circle cx="100" cy="100" r={r} fill="none" stroke={i === 2 ? accent : main} strokeWidth={i === 2 ? 11 : 8} strokeLinecap="round" strokeDasharray={`0.1 ${round((2 * Math.PI * r) / Math.round((2 * Math.PI * r) / 15))}`} />
            </g>
          ))}
          <circle cx="100" cy="100" r="9" fill={accent} />
        </>
      )}
      {vertical === "brand" && (
        <>
          <path d="M4 100C40 38 160 38 196 100C160 162 40 162 4 100Z" fill={main} />
          <circle cx="100" cy="100" r="42" fill="var(--glyph-bg)" />
          <g className="spin"><polygon points={burst(12, 0.58, 5, 76)} transform="translate(62 62)" fill={accent} /></g>
          <circle cx="100" cy="100" r="10" fill="var(--glyph-bg)" />
        </>
      )}
    </svg>
  );
}
