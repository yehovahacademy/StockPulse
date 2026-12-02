import { useEffect, useRef } from "react";
import gsap from "gsap";
import { RANGES } from "../../services/stockService";

/** Segmented 1M / 3M / 6M / 1Y control with a gliding pill. */
export default function RangeTabs({ value, onChange, size = "md" }) {
  const ref = useRef(null);
  const pill = useRef(null);
  useEffect(() => {
    const btn = ref.current?.querySelector(`[data-key="${value}"]`);
    if (btn) gsap.to(pill.current, { x: btn.offsetLeft, width: btn.offsetWidth, duration: 0.45, ease: "power3.out" });
  }, [value]);
  return (
    <div ref={ref} className="relative flex rounded-xl border border-line bg-ink-900 p-1">
      <span ref={pill} className="absolute top-1 bottom-1 left-0 rounded-lg bg-gradient-to-r from-violet/40 to-cyan/30" aria-hidden="true" />
      {RANGES.map((r) => (
        <button key={r.key} data-key={r.key} onClick={() => onChange(r.key)} className={`relative z-10 rounded-lg font-medium ${size === "sm" ? "px-2.5 py-1 text-xs" : "px-3.5 py-1.5 text-sm"} transition-colors ${value === r.key ? "text-fg" : "text-mist-400 hover:text-fg"}`}>
          {r.label}
        </button>
      ))}
    </div>
  );
}
