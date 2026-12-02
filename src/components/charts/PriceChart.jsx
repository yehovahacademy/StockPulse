import { useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { formatUSD } from "../../utils/format";

const W = 800;
const H = 300;
const PAD = { t: 20, r: 16, b: 28, l: 16 };

/** Smooth monotone-ish path through points (Catmull-Rom → Bézier). */
function smoothPath(pts) {
  if (pts.length < 2) return "";
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const t = 0.18;
    d += ` C${p1[0] + (p2[0] - p0[0]) * t},${p1[1] + (p2[1] - p0[1]) * t} ${p2[0] - (p3[0] - p1[0]) * t},${
      p2[1] - (p3[1] - p1[1]) * t
    } ${p2[0]},${p2[1]}`;
  }
  return d;
}

/** Interactive area chart. candles: [{ date: Date, close: number }] */
export default function PriceChart({ candles = [], height = 300 }) {
  const ref = useRef(null);
  const [hover, setHover] = useState(null);

  const { points, line, area, up, min, max, ticks } = useMemo(() => {
    const closes = candles.map((c) => c.close);
    const min = Math.min(...closes);
    const max = Math.max(...closes);
    const span = max - min || 1;
    const innerW = W - PAD.l - PAD.r;
    const innerH = H - PAD.t - PAD.b;
    const points = candles.map((c, i) => [
      PAD.l + (candles.length === 1 ? innerW / 2 : (i / (candles.length - 1)) * innerW),
      PAD.t + innerH - ((c.close - min) / span) * innerH,
    ]);
    const line = smoothPath(points);
    const area = points.length ? `${line} L${points.at(-1)[0]},${H - PAD.b} L${points[0][0]},${H - PAD.b} Z` : "";
    const up = closes.length > 1 ? closes.at(-1) >= closes[0] : true;
    const step = Math.max(1, Math.floor(candles.length / 5));
    const ticks = candles.map((c, i) => ({ i, c })).filter(({ i }) => i % step === 0);
    return { points, line, area, up, min, max, ticks };
  }, [candles]);

  useGSAP(
    () => {
      if (!line) return;
      // Reveal left→right with a clip rect (works at any width, unlike dash tricks on a stretched SVG)
      gsap.fromTo(".pc-reveal", { attr: { width: 0 } }, { attr: { width: W }, duration: 1.6, ease: "power2.inOut" });
      gsap.fromTo(".pc-area", { opacity: 0 }, { opacity: 1, duration: 1.2, delay: 0.4 });
      gsap.fromTo(".pc-end", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.5, delay: 1.5, ease: "back.out(3)" });
    },
    { scope: ref, dependencies: [line] }
  );

  if (!candles.length) return null;

  const color = up ? "var(--color-up)" : "var(--color-down)";
  const ring = (pct) => `color-mix(in oklab, ${color} ${pct}%, transparent)`;
  const gradId = up ? "pc-grad-up" : "pc-grad-down";

  const onMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * W;
    let best = 0;
    for (let i = 1; i < points.length; i++) if (Math.abs(points[i][0] - x) < Math.abs(points[best][0] - x)) best = i;
    setHover(best);
  };

  const h = hover !== null ? { p: points[hover], c: candles[hover] } : null;
  const dateFmt = (d) => d.toLocaleDateString("en-US", { day: "numeric", month: "short" });

  return (
    <div ref={ref} className="relative w-full" style={{ height }}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="none"
        className="h-full w-full overflow-visible"
        onMouseMove={onMove}
        onMouseLeave={() => setHover(null)}
        role="img"
        aria-label={`Price chart from ${formatUSD(candles[0].close)} to ${formatUSD(candles.at(-1).close)}`}
      >
        <defs>
          <linearGradient id="pc-grad-up" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" style={{ stopColor: "var(--color-up)", stopOpacity: 0.28 }} />
            <stop offset="1" style={{ stopColor: "var(--color-up)", stopOpacity: 0 }} />
          </linearGradient>
          <linearGradient id="pc-grad-down" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" style={{ stopColor: "var(--color-down)", stopOpacity: 0.25 }} />
            <stop offset="1" style={{ stopColor: "var(--color-down)", stopOpacity: 0 }} />
          </linearGradient>
          <filter id="pc-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="4" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <clipPath id="pc-clip">
            <rect className="pc-reveal" x="0" y="-20" width={W} height={H + 40} />
          </clipPath>
        </defs>

        {[0.25, 0.5, 0.75].map((f) => (
          <line key={f} x1={PAD.l} x2={W - PAD.r} y1={PAD.t + (H - PAD.t - PAD.b) * f} y2={PAD.t + (H - PAD.t - PAD.b) * f} className="stroke-line" strokeDasharray="3 6" vectorEffect="non-scaling-stroke" />
        ))}

        <g clipPath="url(#pc-clip)">
          <path className="pc-area" d={area} fill={`url(#${gradId})`} />
          <path className="pc-line" d={line} fill="none" style={{ stroke: color }} strokeWidth="2.25" filter="url(#pc-glow)" vectorEffect="non-scaling-stroke" strokeLinecap="round" />
        </g>
        {h && (
          <line x1={h.p[0]} x2={h.p[0]} y1={PAD.t} y2={H - PAD.b} className="stroke-mist-400" strokeOpacity="0.45" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" pointerEvents="none" />
        )}
      </svg>

      {/* Dots are HTML so they stay round while the SVG stretches */}
      <span
        className="pc-end pointer-events-none absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{ left: `${(points.at(-1)[0] / W) * 100}%`, top: `${(points.at(-1)[1] / H) * 100}%`, background: color, boxShadow: `0 0 0 5px ${ring(20)}, 0 0 16px ${color}` }}
      />
      {h && (
        <span
          className="pointer-events-none absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-ink-950"
          style={{ left: `${(h.p[0] / W) * 100}%`, top: `${(h.p[1] / H) * 100}%`, background: color, boxShadow: `0 0 0 6px ${ring(18)}` }}
        />
      )}

      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-between px-1 text-[11px] text-mist-500">
        {ticks.map(({ i, c }) => (
          <span key={i}>{dateFmt(c.date)}</span>
        ))}
      </div>
      <span className="num pointer-events-none absolute top-0 right-1 text-[11px] text-mist-500">{formatUSD(max)}</span>
      <span className="num pointer-events-none absolute right-1 bottom-6 text-[11px] text-mist-500">{formatUSD(min)}</span>

      {h && (
        <div
          className="glass pointer-events-none absolute top-2 z-10 -translate-x-1/2 rounded-xl px-3 py-2 text-center shadow-xl"
          style={{ left: `${(h.p[0] / W) * 100}%` }}
        >
          <p className="num text-sm font-semibold text-fg">{formatUSD(h.c.close)}</p>
          <p className="text-[11px] text-mist-400">
            {h.c.date.toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" })}
          </p>
        </div>
      )}
    </div>
  );
}
