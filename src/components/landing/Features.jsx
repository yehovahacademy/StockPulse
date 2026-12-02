import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/* Each feature has a tiny SVG illustration that animates when it scrolls into view. */

function StocksArt() {
  return (
    <svg viewBox="0 0 200 110" className="h-full w-full">
      {[30, 55, 40, 70, 52, 85, 66, 95].map((h, i) => (
        <rect key={i} className="ft-bar" x={10 + i * 23} y={105 - h} width="14" height={h} rx="3" fill={i === 7 ? "#2ee59d" : "#252f47"} />
      ))}
      <path className="ft-draw" d="M17 80 L40 58 L63 70 L86 40 L109 55 L132 24 L155 38 L178 12" fill="none" stroke="#22d3ee" strokeWidth="2.5" strokeLinecap="round" pathLength="1" />
    </svg>
  );
}

function WatchArt() {
  return (
    <svg viewBox="0 0 200 110" className="h-full w-full">
      {[0, 1, 2].map((i) => (
        <g key={i} className="ft-row" transform={`translate(10 ${10 + i * 33})`}>
          <rect width="180" height="26" rx="8" fill="#121829" stroke="#1e2740" />
          <rect x="10" y="9" width="44" height="8" rx="4" fill="#252f47" />
          <path d={`M110 ${i === 1 ? 8 : 18} L125 13 L140 ${i === 1 ? 18 : 10} L155 ${i === 1 ? 20 : 6}`} fill="none" stroke={i === 1 ? "#ff5c7a" : "#2ee59d"} strokeWidth="2" strokeLinecap="round" />
          <path className={i === 0 ? "ft-star" : ""} d="M168 7l1.9 3.9 4.3.6-3.1 3 .7 4.3-3.8-2-3.8 2 .7-4.3-3.1-3 4.3-.6z" fill={i === 0 ? "#fbbf24" : "#252f47"} />
        </g>
      ))}
    </svg>
  );
}

function PortfolioArt() {
  const R = 38;
  const C = 2 * Math.PI * R;
  const segs = [
    { v: 0.42, c: "#8b5cf6" },
    { v: 0.28, c: "#22d3ee" },
    { v: 0.18, c: "#2ee59d" },
    { v: 0.12, c: "#fbbf24" },
  ];
  let off = 0;
  return (
    <svg viewBox="0 0 200 110" className="h-full w-full">
      <g transform="translate(55 55) rotate(-90)">
        {segs.map((s, i) => {
          const el = (
            <circle key={i} className="ft-seg" r={R} fill="none" stroke={s.c} strokeWidth="14" strokeDasharray={`${s.v * C - 3} ${C}`} strokeDashoffset={-off} />
          );
          off += s.v * C;
          return el;
        })}
      </g>
      {segs.map((s, i) => (
        <g key={i} className="ft-legend" transform={`translate(115 ${22 + i * 20})`}>
          <rect width="10" height="10" rx="3" fill={s.c} />
          <rect x="16" y="2" width={60 - i * 10} height="6" rx="3" fill="#252f47" />
        </g>
      ))}
    </svg>
  );
}

function DashArt() {
  return (
    <svg viewBox="0 0 200 110" className="h-full w-full">
      <path d="M30 95 A70 70 0 0 1 170 95" fill="none" stroke="#1a2236" strokeWidth="14" strokeLinecap="round" />
      <path className="ft-draw" d="M30 95 A70 70 0 0 1 170 95" fill="none" stroke="url(#ft-gauge)" strokeWidth="14" strokeLinecap="round" pathLength="1" />
      <defs>
        <linearGradient id="ft-gauge" x1="0" x2="1">
          <stop offset="0" stopColor="#8b5cf6" />
          <stop offset="1" stopColor="#2ee59d" />
        </linearGradient>
      </defs>
      <g className="ft-needle" style={{ transformOrigin: "100px 95px" }}>
        <line x1="100" y1="95" x2="100" y2="40" stroke="#f4f6fb" strokeWidth="3" strokeLinecap="round" />
        <circle cx="100" cy="95" r="6" fill="#f4f6fb" />
      </g>
    </svg>
  );
}

const FEATURES = [
  { title: "Live stock data", body: "Search US stocks and see price, day change and history on a fast, interactive chart.", Art: StocksArt, tint: "from-cyan/20" },
  { title: "Smart watchlist", body: "Star the stocks you care about and see how all of them are moving at a glance.", Art: WatchArt, tint: "from-amber/20" },
  { title: "Portfolio tracking", body: "Log your holdings once. StockPulse works out value, invested amount and P&L for you.", Art: PortfolioArt, tint: "from-violet/25" },
  { title: "One dashboard", body: "Your totals, allocation and watchlist movers together — the whole picture in one view.", Art: DashArt, tint: "from-up/20" },
];

export default function Features() {
  const ref = useRef(null);

  useGSAP(
    () => {
      gsap.from(".ft-heading > *", {
        y: 40,
        opacity: 0,
        duration: 1,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: { trigger: ".ft-heading", start: "top 80%" },
      });

      gsap.utils.toArray(".ft-card").forEach((card, i) => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: card, start: "top 85%" } });
        tl.from(card, { y: 70, opacity: 0, rotateX: -12, duration: 1, delay: (i % 2) * 0.12, ease: "power3.out" })
          .from(card.querySelectorAll(".ft-bar"), { scaleY: 0, transformOrigin: "bottom", stagger: 0.05, duration: 0.5 }, "-=0.5")
          .fromTo(card.querySelectorAll(".ft-draw"), { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.2, ease: "power2.inOut" }, "-=0.6")
          .from(card.querySelectorAll(".ft-row"), { x: -30, opacity: 0, stagger: 0.12, duration: 0.5 }, "<")
          .from(card.querySelectorAll(".ft-star"), { scale: 0, rotate: -180, transformOrigin: "center", duration: 0.7, ease: "back.out(3)" }, "-=0.2")
          .from(card.querySelectorAll(".ft-seg"), { strokeDasharray: "0 999", duration: 1, stagger: 0.12 }, "<")
          .from(card.querySelectorAll(".ft-legend"), { x: 20, opacity: 0, stagger: 0.08, duration: 0.4 }, "<")
          .fromTo(card.querySelectorAll(".ft-needle"), { rotate: -90 }, { rotate: 40, duration: 1.4, ease: "elastic.out(1, 0.45)" }, "<");
      });
    },
    { scope: ref }
  );

  return (
    <section id="features" ref={ref} className="relative mx-auto max-w-6xl px-5 py-28 sm:py-36">
      <div className="ft-heading max-w-2xl">
        <p className="text-sm font-semibold tracking-[0.25em] text-cyan uppercase">Features</p>
        <h2 className="mt-4 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
          Everything you check daily, <span className="text-gradient">in one place.</span>
        </h2>
        <p className="mt-5 text-lg text-mist-400">Four focused tools that work together, so you spend less time switching apps and more time deciding.</p>
      </div>

      <div className="mt-16 grid gap-5 [perspective:1400px] md:grid-cols-2">
        {FEATURES.map(({ title, body, Art, tint }) => (
          <article key={title} className="ft-card card group relative overflow-hidden p-7 transition-colors duration-500 hover:border-ink-600">
            <div className={`pointer-events-none absolute -top-20 -right-20 h-60 w-60 rounded-full bg-gradient-to-br ${tint} to-transparent opacity-50 blur-3xl transition-opacity duration-500 group-hover:opacity-100`} />
            <div className="relative h-36 rounded-2xl border border-line bg-ink-900/70 p-4">
              <Art />
            </div>
            <h3 className="relative mt-6 font-display text-xl font-semibold text-white">{title}</h3>
            <p className="relative mt-2 leading-relaxed text-mist-400">{body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
