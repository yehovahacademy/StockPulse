import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// Names only — no prices, so nothing here pretends to be live data.
const SYMBOLS = ["S&P 500", "NASDAQ", "AAPL", "MSFT", "NVDA", "GOOGL", "AMZN", "META", "TSLA", "NFLX", "AMD", "JPM", "V", "DIS", "KO", "NKE"];

export default function Marquee() {
  const ref = useRef(null);

  useGSAP(
    () => {
      const track = ref.current.querySelector(".mq-track");
      const loop = gsap.to(track, { xPercent: -50, duration: 40, ease: "none", repeat: -1 });

      // Scroll speed nudges the marquee (faster + reversed when scrolling up)
      ScrollTrigger.create({
        trigger: ref.current,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
          const v = self.getVelocity() / 300;
          gsap.to(loop, { timeScale: gsap.utils.clamp(-4, 4, self.direction * Math.max(1, Math.abs(v))), duration: 0.3, overwrite: true });
          gsap.to(loop, { timeScale: self.direction, duration: 1.2, delay: 0.3 });
        },
      });
    },
    { scope: ref }
  );

  const row = SYMBOLS.map((s) => (
    <span key={s} className="flex items-center gap-6 pr-6">
      <span className="font-display text-2xl font-semibold tracking-tight text-mist-500 transition-colors hover:text-white sm:text-3xl">{s}</span>
      <svg viewBox="0 0 24 24" className="h-4 w-4 text-violet" aria-hidden="true">
        <path d="M12 2l2.4 7.6H22l-6.2 4.6 2.4 7.6L12 17.2l-6.2 4.6 2.4-7.6L2 9.6h7.6z" fill="currentColor" />
      </svg>
    </span>
  ));

  return (
    <div ref={ref} className="relative overflow-hidden border-y border-line bg-ink-900/60 py-6" aria-label="US market symbols">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-ink-950 to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-ink-950 to-transparent" />
      <div className="mq-track flex w-max">
        <div className="flex">{row}</div>
        <div className="flex" aria-hidden="true">{row}</div>
      </div>
    </div>
  );
}
