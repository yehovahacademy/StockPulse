import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

// Diverging scale: two greens → neutral gray → two reds, so "hold" sits in the middle
const BANDS = [
  { key: "strongBuy", label: "Strong buy", color: "var(--color-up)" },
  { key: "buy", label: "Buy", color: "color-mix(in oklab, var(--color-up) 55%, var(--color-ink-800))" },
  { key: "hold", label: "Hold", color: "var(--color-mist-500)" },
  { key: "sell", label: "Sell", color: "color-mix(in oklab, var(--color-down) 55%, var(--color-ink-800))" },
  { key: "strongSell", label: "Strong sell", color: "var(--color-down)" },
];

const total = (r) => BANDS.reduce((s, b) => s + (r[b.key] ?? 0), 0);

/** Weighted score from +2 (all strong buy) to −2 (all strong sell) → a consensus word. */
function consensus(r) {
  const n = total(r);
  if (!n) return null;
  const score = (2 * r.strongBuy + r.buy - r.sell - 2 * r.strongSell) / n;
  const label = score > 0.75 ? "Strong buy" : score > 0.25 ? "Buy" : score > -0.25 ? "Hold" : score > -0.75 ? "Sell" : "Strong sell";
  const tone = score > 0.25 ? "text-up" : score < -0.25 ? "text-down" : "text-mist-200";
  return { label, tone, n };
}

const month = (period) => new Date(`${period}T00:00:00`).toLocaleDateString("en-US", { month: "short" });

/** recommendations: newest first [{ period, strongBuy, buy, hold, sell, strongSell }] */
export default function AnalystRatings({ recommendations = [] }) {
  const ref = useRef(null);
  const latest = recommendations[0];
  const c = latest ? consensus(latest) : null;

  useGSAP(
    () => {
      gsap.fromTo(".ar-seg", { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: "power3.out", stagger: 0.05 });
      gsap.fromTo(".ar-col", { scaleY: 0 }, { scaleY: 1, duration: 0.7, ease: "power3.out", stagger: 0.06, delay: 0.3 });
    },
    { scope: ref, dependencies: [latest?.period] }
  );

  if (!latest || !c) return <p className="py-6 text-center text-sm text-mist-500">No analyst coverage for this stock.</p>;

  // Oldest → newest for the trend columns
  const trend = [...recommendations].reverse();
  const maxN = Math.max(...trend.map(total), 1);

  return (
    <div ref={ref}>
      <div className="flex items-baseline justify-between gap-3">
        <p className={`font-display text-2xl font-semibold ${c.tone}`}>{c.label}</p>
        <p className="text-xs text-mist-500">{c.n} analysts · {month(latest.period)}</p>
      </div>

      {/* latest month: one stacked bar, 2px gaps between segments */}
      <div className="mt-3 flex h-3 gap-0.5 overflow-hidden rounded-[4px]" role="img" aria-label={BANDS.map((b) => `${b.label} ${latest[b.key]}`).join(", ")}>
        {BANDS.filter((b) => latest[b.key] > 0).map((b) => (
          <span key={b.key} className="ar-seg h-full origin-left first:rounded-l-[4px] last:rounded-r-[4px]" style={{ width: `${(latest[b.key] / c.n) * 100}%`, background: b.color }} title={`${b.label}: ${latest[b.key]}`} />
        ))}
      </div>

      {/* legend doubles as the exact counts */}
      <ul className="mt-3 grid grid-cols-5 gap-1 text-center">
        {BANDS.map((b) => (
          <li key={b.key}>
            <p className="flex items-center justify-center gap-1.5">
              <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: b.color }} />
              <span className="num text-sm font-semibold text-fg">{latest[b.key]}</span>
            </p>
            <p className="mt-0.5 text-[10px] leading-tight text-mist-500">{b.label}</p>
          </li>
        ))}
      </ul>

      {/* last few months */}
      {trend.length > 1 && (
        <div className="mt-5 border-t border-line pt-4">
          <p className="mb-2 text-xs text-mist-500">Last {trend.length} months</p>
          <div className="flex h-20 items-end gap-3">
            {trend.map((r) => {
              const n = total(r);
              return (
                <div key={r.period} className="flex flex-1 flex-col items-center gap-1.5">
                  <div className="ar-col flex w-full max-w-10 origin-bottom flex-col-reverse gap-px overflow-hidden rounded-t-[4px]" style={{ height: `${(n / maxN) * 64}px` }} title={BANDS.map((b) => `${b.label}: ${r[b.key]}`).join("\n")}>
                    {BANDS.filter((b) => r[b.key] > 0).map((b) => (
                      <span key={b.key} style={{ height: `${(r[b.key] / n) * 100}%`, background: b.color }} />
                    ))}
                  </div>
                  <span className="text-[10px] text-mist-500">{month(r.period)}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
