import { useState } from "react";
import { formatPct, trendClass } from "../../utils/format";

/**
 * Company logo tile when we have one (from Finnhub), otherwise a colored monogram
 * (stable color per symbol). Falls back to the monogram if the logo fails to load.
 */
export function SymbolAvatar({ symbol = "", size = "h-10 w-10", logo }) {
  const [broken, setBroken] = useState(false);
  if (logo && !broken) {
    return (
      // Finnhub logos are full-bleed square tiles, so fill the avatar edge to edge
      <span className={`${size} block shrink-0 overflow-hidden rounded-xl border border-line bg-ink-800`}>
        <img src={logo} alt="" loading="lazy" className="h-full w-full object-cover" onError={() => setBroken(true)} />
      </span>
    );
  }
  const hues = [262, 190, 152, 330, 38, 210, 288];
  const hue = hues[[...symbol].reduce((a, c) => a + c.charCodeAt(0), 0) % hues.length];
  return (
    <span
      className={`sym-avatar ${size} grid shrink-0 place-items-center rounded-xl font-display text-xs font-bold tracking-wide`}
      style={{ "--h": hue }}
    >
      {symbol.slice(0, 2)}
    </span>
  );
}

export function ChangeBadge({ value, className = "" }) {
  if (value === null || value === undefined) return <span className="num text-sm text-mist-500">—</span>;
  const up = value > 0;
  const down = value < 0;
  return (
    <span
      className={`num inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-xs font-semibold ${
        up ? "bg-up/10" : down ? "bg-down/10" : "bg-ink-700"
      } ${trendClass(value)} ${className}`}
    >
      <svg viewBox="0 0 10 10" className={`h-2 w-2 ${down ? "rotate-180" : ""} ${!up && !down ? "hidden" : ""}`}>
        <path d="M5 1l4 7H1z" fill="currentColor" />
      </svg>
      {formatPct(value)}
    </span>
  );
}
