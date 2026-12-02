import { useRef } from "react";
import gsap from "gsap";

export default function StarButton({ active, busy, onClick, label = "watchlist", size = "h-5 w-5", className = "" }) {
  const ref = useRef(null);

  const handle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (busy) return;
    gsap.fromTo(ref.current, { scale: 0.6, rotate: active ? 0 : -72 }, { scale: 1, rotate: 0, duration: 0.6, ease: "elastic.out(1, 0.4)" });
    onClick?.();
  };

  return (
    <button
      onClick={handle}
      className={`rounded-lg p-2 transition-colors ${active ? "text-amber hover:bg-amber/10" : "text-mist-500 hover:bg-ink-700 hover:text-fg"} ${className}`}
      aria-pressed={active}
      aria-label={active ? `Remove from ${label}` : `Add to ${label}`}
      title={active ? `Remove from ${label}` : `Add to ${label}`}
    >
      <svg ref={ref} viewBox="0 0 24 24" className={size} fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
        <path d="M12 17.3l-5.4 3.2 1.4-6.1L3.3 10l6.2-.5L12 3.8l2.5 5.7 6.2.5-4.7 4.4 1.4 6.1z" />
      </svg>
    </button>
  );
}
