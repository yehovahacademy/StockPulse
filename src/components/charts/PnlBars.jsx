import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { formatPct, formatSigned } from "../../utils/format";

/**
 * Diverging horizontal bars: profit grows right of the zero line, loss grows left.
 * rows: [{ symbol, pnl, pnlPct }] — rows without a price (pnl null) are skipped.
 */
export default function PnlBars({ rows = [] }) {
  const ref = useRef(null);
  const [hover, setHover] = useState(null);
  const data = rows.filter((r) => r.pnl !== null).sort((a, b) => b.pnl - a.pnl);
  const maxAbs = Math.max(...data.map((r) => Math.abs(r.pnl)), 1);
  const hasLoss = data.some((r) => r.pnl < 0);
  const hasGain = data.some((r) => r.pnl > 0);
  // Put zero where it leaves the most room: centre when mixed, at an edge when all one sign
  const zero = hasLoss && hasGain ? 50 : hasLoss ? 100 : 0;

  useGSAP(
    () => {
      gsap.fromTo(".pnl-bar", { scaleX: 0 }, { scaleX: 1, duration: 1, ease: "power3.out", stagger: 0.06 });
    },
    { scope: ref, dependencies: [data.length] }
  );

  if (!data.length) return <p className="px-5 py-10 text-center text-sm text-mist-500">P&L shows up once live prices load.</p>;

  return (
    <ul ref={ref} className="space-y-1 px-5 py-4" role="list">
      {data.map((r) => {
        const gain = r.pnl >= 0;
        const span = zero === 50 ? 50 : 100;
        const w = (Math.abs(r.pnl) / maxAbs) * span;
        return (
          <li
            key={r.symbol}
            className={`grid grid-cols-[88px_1fr_96px] items-center gap-3 rounded-lg px-2 py-2 transition-colors ${hover === r.symbol ? "bg-fg/[0.03]" : ""}`}
            onMouseEnter={() => setHover(r.symbol)}
            onMouseLeave={() => setHover(null)}
          >
            <span className="truncate text-sm font-semibold text-fg">{r.symbol}</span>
            <span className="relative h-5">
              {/* zero line */}
              <span className="absolute inset-y-[-4px] w-px bg-ink-600" style={{ left: `${zero}%` }} />
              <span
                className={`pnl-bar absolute top-1/2 h-3 -translate-y-1/2 ${gain ? "origin-left rounded-r-[4px] bg-up" : "origin-right rounded-l-[4px] bg-down"}`}
                style={gain ? { left: `${zero}%`, width: `${w}%` } : { right: `${100 - zero}%`, width: `${w}%` }}
              />
            </span>
            <span className="text-right">
              <span className={`num block text-sm font-medium ${gain ? "text-up" : "text-down"}`}>{formatSigned(r.pnl)}</span>
              <span className="num block text-[11px] text-mist-500">{formatPct(r.pnlPct)}</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}
