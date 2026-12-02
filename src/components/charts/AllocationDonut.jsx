import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { formatUSD } from "../../utils/format";

export const SLICE_COLORS = ["#8b5cf6", "#22d3ee", "#2ee59d", "#fbbf24", "#f472b6", "#60a5fa", "#a3e635", "#fb923c"];

/** slices: [{ label, value }] — animated SVG donut with hover focus */
export default function AllocationDonut({ slices = [], size = 200 }) {
  const ref = useRef(null);
  const [active, setActive] = useState(null);
  const total = slices.reduce((s, x) => s + x.value, 0);
  const R = 70;
  const C = 2 * Math.PI * R;

  useGSAP(
    () => {
      gsap.from(".donut-seg", { strokeDasharray: `0 ${C}`, duration: 1.2, ease: "power3.out", stagger: 0.08 });
    },
    { scope: ref, dependencies: [slices.length] }
  );

  let offset = 0;
  const current = active !== null ? slices[active] : null;

  return (
    <div ref={ref} className="relative mx-auto" style={{ width: size, height: size }}>
      <svg viewBox="0 0 180 180" className="h-full w-full -rotate-90">
        <circle cx="90" cy="90" r={R} fill="none" className="stroke-ink-700" strokeWidth="18" />
        {slices.map((s, i) => {
          const len = total ? (s.value / total) * C : 0;
          const seg = (
            <circle
              key={s.label}
              className="donut-seg cursor-pointer transition-[stroke-width,opacity] duration-300"
              cx="90"
              cy="90"
              r={R}
              fill="none"
              stroke={SLICE_COLORS[i % SLICE_COLORS.length]}
              strokeWidth={active === i ? 24 : 18}
              strokeDasharray={`${Math.max(len - 2, 0)} ${C}`}
              strokeDashoffset={-offset}
              opacity={active === null || active === i ? 1 : 0.35}
              onMouseEnter={() => setActive(i)}
              onMouseLeave={() => setActive(null)}
            />
          );
          offset += len;
          return seg;
        })}
      </svg>
      <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
        <div>
          <p className="text-xs text-mist-400">{current ? current.label : "Total value"}</p>
          <p className="num text-lg font-semibold text-fg">{formatUSD(current ? current.value : total, { compact: true, compactFrom: 1e5 })}</p>
          {current && total > 0 && <p className="num text-xs text-mist-400">{((current.value / total) * 100).toFixed(1)}%</p>}
        </div>
      </div>
    </div>
  );
}
