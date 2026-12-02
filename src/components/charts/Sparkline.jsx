import { useId, useMemo } from "react";

/** Tiny trend line with a soft fill. values: number[]. Colour follows direction (first → last). */
export default function Sparkline({ values = [], width = 96, height = 36, className = "" }) {
  const gid = useId().replace(/:/g, "");
  const { line, area, up } = useMemo(() => {
    if (values.length < 2) return { line: "", area: "", up: true };
    const min = Math.min(...values);
    const max = Math.max(...values);
    const span = max - min || 1;
    const pts = values.map((v, i) => [(i / (values.length - 1)) * width, 2 + (height - 4) * (1 - (v - min) / span)]);
    const line = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
    return { line, area: `${line} L${width},${height} L0,${height} Z`, up: values.at(-1) >= values[0] };
  }, [values, width, height]);

  if (!line) return <span className={`block ${className}`} style={{ width, height }} />;
  const color = up ? "var(--color-up)" : "var(--color-down)";

  return (
    <svg viewBox={`0 0 ${width} ${height}`} width={width} height={height} className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`sp-${gid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: color, stopOpacity: 0.22 }} />
          <stop offset="1" style={{ stopColor: color, stopOpacity: 0 }} />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#sp-${gid})`} />
      <path d={line} fill="none" style={{ stroke: color }} strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}
