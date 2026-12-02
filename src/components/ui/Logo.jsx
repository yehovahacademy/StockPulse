import { useId, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

/** Pulse-line logo. `animate` draws the line in on mount. */
export default function Logo({ size = 32, animate = false, withText = true, className = "" }) {
  const ref = useRef(null);
  const gid = useId().replace(/:/g, "");

  useGSAP(
    () => {
      if (!animate) return;
      const path = ref.current.querySelector(".logo-pulse");
      const len = path.getTotalLength();
      gsap.fromTo(path, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.2, ease: "power2.inOut" });
    },
    { scope: ref, dependencies: [animate] }
  );

  return (
    <span ref={ref} className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
        <defs>
          <linearGradient id={`lg-${gid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#8b5cf6" />
            <stop offset="1" stopColor="#22d3ee" />
          </linearGradient>
        </defs>
        <rect width="32" height="32" rx="9" className="fill-ink-850 stroke-line" />
        <path
          className="logo-pulse"
          d="M4 17h6l3-7 4 13 3-9 2 3h6"
          fill="none"
          stroke={`url(#lg-${gid})`}
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {withText && (
        <span className="font-display text-lg font-bold tracking-tight text-fg">
          Stock<span className="text-gradient">Pulse</span>
        </span>
      )}
    </span>
  );
}
