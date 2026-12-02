import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const STATEMENT =
  "Markets move fast. Your tools shouldn't slow you down. StockPulse puts prices, watchlists and holdings side by side so every decision starts with the full picture.";
const HIGHLIGHT = new Set(["fast.", "full", "picture."]);

/**
 * Pinned section: words light up one by one and a growth line draws itself
 * as you scroll (both scrubbed to the scrollbar).
 */
export default function ScrollStory() {
  const ref = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({
          scrollTrigger: { trigger: ref.current, start: "top top", end: "+=140%", scrub: 0.6, pin: true },
        });
        tl.fromTo(".ss-word", { opacity: 0.12 }, { opacity: 1, stagger: 0.1, ease: "none" }, 0)
          .fromTo(".ss-line", { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: "none", duration: 2.6 }, 0)
          .fromTo(".ss-area", { opacity: 0 }, { opacity: 1, ease: "none", duration: 1 }, 1.6)
          .from(".ss-marker", { scale: 0, opacity: 0, transformOrigin: "center", stagger: 0.5, ease: "back.out(3)", duration: 0.3 }, 0.4)
          .to(".ss-progress", { scaleX: 1, ease: "none", duration: 2.6 }, 0);
      });

      // Mobile / reduced motion: simple fade-in, no pinning
      mm.add("(max-width: 767px), (prefers-reduced-motion: reduce)", () => {
        gsap.set(".ss-line", { strokeDashoffset: 0 });
        gsap.from(".ss-word", { opacity: 0.15, stagger: 0.03, scrollTrigger: { trigger: ref.current, start: "top 70%", end: "bottom 60%", scrub: true } });
      });

      return () => mm.revert();
    },
    { scope: ref }
  );

  return (
    <section id="story" ref={ref} className="relative flex min-h-screen items-center overflow-hidden py-24">
      <svg className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] w-full" viewBox="0 0 1440 400" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="ss-stroke" x1="0" x2="1">
            <stop offset="0" stopColor="#8b5cf6" />
            <stop offset=".55" stopColor="#22d3ee" />
            <stop offset="1" stopColor="#2ee59d" />
          </linearGradient>
          <linearGradient id="ss-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#8b5cf6" stopOpacity=".18" />
            <stop offset="1" stopColor="#8b5cf6" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          className="ss-area"
          d="M0 360 C120 350 180 300 300 310 C420 320 470 250 600 240 C730 230 760 280 880 250 C1000 220 1040 140 1160 120 C1280 100 1340 60 1440 40 L1440 400 L0 400 Z"
          fill="url(#ss-fill)"
        />
        <path
          className="ss-line"
          d="M0 360 C120 350 180 300 300 310 C420 320 470 250 600 240 C730 230 760 280 880 250 C1000 220 1040 140 1160 120 C1280 100 1340 60 1440 40"
          fill="none"
          stroke="url(#ss-stroke)"
          strokeWidth="3"
          pathLength="1"
          strokeDasharray="1"
          strokeDashoffset="1"
        />
      </svg>
      {/* Points on the curve: x/1440 → left, (400-y)/400 × 55% (svg height) → bottom */}
      {[
        [300, 310],
        [880, 250],
        [1160, 120],
      ].map(([x, y], i) => (
        <span
          key={i}
          className="pointer-events-none absolute"
          style={{ left: `${(x / 1440) * 100}%`, bottom: `${((400 - y) / 400) * 55}%`, transform: "translate(-50%, 50%)" }}
        >
          <span className="ss-marker block h-3 w-3 rounded-full bg-cyan shadow-[0_0_0_6px_rgba(34,211,238,.18),0_0_20px_#22d3ee]" />
        </span>
      ))}

      <div className="relative mx-auto max-w-5xl px-5">
        <p className="text-sm font-semibold tracking-[0.25em] text-violet uppercase">Why StockPulse</p>
        <p className="mt-6 font-display text-3xl leading-[1.25] font-semibold tracking-tight sm:text-5xl sm:leading-[1.15]">
          {STATEMENT.split(" ").map((w, i) => (
            <span key={i} className={`ss-word ${HIGHLIGHT.has(w) ? "text-gradient" : "text-white"}`}>
              {w}{" "}
            </span>
          ))}
        </p>
        <div className="mt-12 h-[3px] w-48 overflow-hidden rounded-full bg-ink-700">
          <div className="ss-progress h-full origin-left scale-x-0 bg-gradient-to-r from-violet to-cyan" />
        </div>
      </div>
    </section>
  );
}
