import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";

gsap.registerPlugin(MotionPathPlugin);

// Decorative, illustrative chart for the hero — not market data.
const LINE =
  "M0 210 C40 200 60 170 95 175 C130 180 140 140 175 132 C210 124 225 160 260 150 C295 140 300 95 340 88 C380 81 390 118 425 104 C460 90 470 52 505 46 C540 40 555 70 590 58 C620 48 630 30 660 24";
const AREA = `${LINE} L660 260 L0 260 Z`;
const BARS = [38, 52, 30, 66, 48, 74, 58, 88, 62, 96, 70, 104];

export default function HeroVisual({ play }) {
  const ref = useRef(null);

  useGSAP(
    () => {
      if (!play) return;
      const line = ref.current.querySelector(".hv-line");
      const len = line.getTotalLength();

      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from(".hv-card", { y: 60, opacity: 0, rotateX: 18, duration: 1.1 })
        .from(".hv-bar", { scaleY: 0, transformOrigin: "bottom", duration: 0.7, stagger: 0.04 }, 0.4)
        .fromTo(line, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 2, ease: "power2.inOut" }, 0.5)
        .from(".hv-area", { opacity: 0, duration: 1.2 }, 1.2)
        .from(".hv-glowline", { opacity: 0, duration: 0.8 }, 2.2)
        .from(".hv-chip", { y: 24, opacity: 0, scale: 0.9, duration: 0.7, stagger: 0.15, ease: "back.out(1.8)" }, 1.3)
        .from(".hv-dot", { scale: 0, opacity: 0, duration: 0.4 }, 2.3);

      // Glowing dot keeps riding the line
      gsap.to(".hv-dot", {
        motionPath: { path: line, align: line, alignOrigin: [0.5, 0.5] },
        duration: 6,
        ease: "none",
        repeat: -1,
        delay: 2.5,
      });

      gsap.to(".hv-orbit-1", { rotate: 360, duration: 40, repeat: -1, ease: "none", transformOrigin: "50% 50%" });
      gsap.to(".hv-orbit-2", { rotate: -360, duration: 60, repeat: -1, ease: "none", transformOrigin: "50% 50%" });

      // Subtle 3D tilt following the pointer
      const card = ref.current.querySelector(".hv-card");
      const onMove = (e) => {
        const r = ref.current.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        gsap.to(card, { rotateY: x * 8, rotateX: -y * 8, duration: 0.8, ease: "power2.out" });
      };
      const onLeave = () => gsap.to(card, { rotateY: 0, rotateX: 0, duration: 1, ease: "elastic.out(1, 0.5)" });
      ref.current.addEventListener("mousemove", onMove);
      ref.current.addEventListener("mouseleave", onLeave);
      return () => {
        ref.current?.removeEventListener("mousemove", onMove);
        ref.current?.removeEventListener("mouseleave", onLeave);
      };
    },
    { scope: ref, dependencies: [play] }
  );

  return (
    <div ref={ref} className="relative mx-auto w-full max-w-xl [perspective:1200px]" style={{ visibility: play ? "visible" : "hidden" }}>
      {/* orbit rings */}
      <svg className="pointer-events-none absolute -inset-16 h-[calc(100%+8rem)] w-[calc(100%+8rem)] opacity-50" viewBox="0 0 400 400" aria-hidden="true">
        <g className="hv-orbit-1">
          <circle cx="200" cy="200" r="190" fill="none" stroke="#8b5cf6" strokeOpacity=".25" strokeDasharray="2 10" />
          <circle cx="390" cy="200" r="4" fill="#8b5cf6" />
        </g>
        <g className="hv-orbit-2">
          <circle cx="200" cy="200" r="160" fill="none" stroke="#22d3ee" strokeOpacity=".2" strokeDasharray="1 7" />
          <circle cx="40" cy="200" r="3" fill="#22d3ee" />
        </g>
      </svg>

      <div className="hv-card card relative overflow-hidden p-5 shadow-2xl shadow-violet/10 [transform-style:preserve-3d]">
        <div className="pointer-events-none absolute -top-24 -right-24 h-56 w-56 rounded-full bg-violet/20 blur-3xl" />
        <div className="relative flex items-center justify-between">
          <div>
            <p className="text-xs tracking-wider text-mist-500 uppercase">Portfolio value</p>
            <p className="num mt-1 text-2xl font-semibold text-white">$ •••,•••</p>
          </div>
          <div className="flex gap-1 rounded-lg bg-ink-900 p-1 text-[11px] text-mist-400">
            {["1D", "1W", "1M", "1Y"].map((r, i) => (
              <span key={r} className={`rounded-md px-2 py-1 ${i === 2 ? "bg-ink-700 text-white" : ""}`}>
                {r}
              </span>
            ))}
          </div>
        </div>

        <svg viewBox="0 0 660 260" className="relative mt-4 h-auto w-full" aria-hidden="true">
          <defs>
            <linearGradient id="hv-stroke" x1="0" x2="1">
              <stop offset="0" stopColor="#8b5cf6" />
              <stop offset=".6" stopColor="#22d3ee" />
              <stop offset="1" stopColor="#2ee59d" />
            </linearGradient>
            <linearGradient id="hv-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#22d3ee" stopOpacity=".25" />
              <stop offset="1" stopColor="#22d3ee" stopOpacity="0" />
            </linearGradient>
            <filter id="hv-glow">
              <feGaussianBlur stdDeviation="5" />
            </filter>
          </defs>
          {BARS.map((h, i) => (
            <rect key={i} className="hv-bar" x={14 + i * 54} y={260 - h} width="22" height={h} rx="4" fill="#1a2236" />
          ))}
          <path className="hv-area" d={AREA} fill="url(#hv-fill)" />
          <path d={LINE} fill="none" stroke="url(#hv-stroke)" strokeWidth="8" opacity=".35" filter="url(#hv-glow)" className="hv-glowline" />
          <path className="hv-line" d={LINE} fill="none" stroke="url(#hv-stroke)" strokeWidth="3" strokeLinecap="round" />
          <g className="hv-dot">
            <circle r="12" fill="#2ee59d" opacity=".25" />
            <circle r="5" fill="#2ee59d" />
          </g>
        </svg>
        <p className="relative mt-2 text-right text-[10px] tracking-wider text-mist-500 uppercase">Illustration</p>
      </div>

      <div className="hv-chip glass absolute -top-14 -left-4 flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5 shadow-xl sm:-left-10">
        <span className="grid h-8 w-8 place-items-center rounded-xl bg-up/15 text-up">
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
            <path d="M3 17l6-6 4 4 8-8M15 7h6v6" />
          </svg>
        </span>
        <div>
          <p className="text-[11px] text-mist-400">Live quotes</p>
          <p className="text-sm font-semibold text-white">US stocks</p>
        </div>
      </div>

      <div className="hv-chip glass absolute -right-3 -bottom-6 flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5 shadow-xl sm:-right-8">
        <span className="relative grid h-8 w-8 place-items-center rounded-xl bg-violet/15 text-violet">
          <span className="absolute inset-0 animate-ping rounded-xl bg-violet/20" />
          <svg viewBox="0 0 24 24" className="relative h-4 w-4" fill="currentColor">
            <path d="M12 17.3l-5.4 3.2 1.4-6.1L3.3 10l6.2-.5L12 3.8l2.5 5.7 6.2.5-4.7 4.4 1.4 6.1z" />
          </svg>
        </span>
        <div>
          <p className="text-[11px] text-mist-400">Watchlist</p>
          <p className="text-sm font-semibold text-white">Never miss a move</p>
        </div>
      </div>
    </div>
  );
}
