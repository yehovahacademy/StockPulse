import { useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useTypewriter } from "../../hooks/useTypewriter";
import { scrollToId } from "../../hooks/useSmoothScroll";
import HeroVisual from "./HeroVisual";
import Icon from "../ui/Icon";

const WORDS = ["pulse.", "momentum.", "edge.", "story."];

export default function Hero({ play }) {
  const ref = useRef(null);
  const { text } = useTypewriter(play ? WORDS : [], { startDelay: 900 });

  useGSAP(
    () => {
      if (!play) return;
      const tl = gsap.timeline({ defaults: { ease: "power4.out" } });
      tl.from(".hero-eyebrow", { y: 20, opacity: 0, duration: 0.7 }, 0.1)
        .from(".hero-line > span", { yPercent: 115, rotate: 3, duration: 1.1, stagger: 0.12 }, 0.2)
        .from(".hero-sub", { y: 24, opacity: 0, duration: 0.9 }, 0.6)
        .from(".hero-cta > *", { y: 20, opacity: 0, duration: 0.7, stagger: 0.1 }, 0.75)
        .from(".hero-meta > *", { opacity: 0, x: -10, duration: 0.6, stagger: 0.08 }, 0.95);

      // Ambient blobs drift slowly
      gsap.to(".hero-blob-1", { x: 60, y: 40, duration: 9, yoyo: true, repeat: -1, ease: "sine.inOut" });
      gsap.to(".hero-blob-2", { x: -50, y: -30, duration: 11, yoyo: true, repeat: -1, ease: "sine.inOut" });

      // Hero parallax out as you scroll away
      gsap.to(".hero-copy", {
        yPercent: -18,
        opacity: 0.2,
        ease: "none",
        scrollTrigger: { trigger: ref.current, start: "top top", end: "bottom top", scrub: true },
      });
    },
    { scope: ref, dependencies: [play] }
  );

  return (
    <section ref={ref} className="noise relative isolate overflow-hidden pt-32 pb-24 sm:pt-40 lg:min-h-screen">
      <div className="grid-bg absolute inset-0 -z-10" />
      <div className="hero-blob-1 absolute top-10 -left-40 -z-10 h-[28rem] w-[28rem] rounded-full bg-violet/20 blur-[110px]" />
      <div className="hero-blob-2 absolute top-40 -right-40 -z-10 h-[26rem] w-[26rem] rounded-full bg-cyan/15 blur-[110px]" />

      <div className="mx-auto grid max-w-6xl items-center gap-16 px-5 lg:grid-cols-[1.05fr_1fr]">
        <div className="hero-copy" style={{ visibility: play ? "visible" : "hidden" }}>
          <span className="hero-eyebrow inline-flex items-center gap-2 rounded-full border border-line bg-ink-850/80 px-3 py-1.5 text-xs font-medium text-mist-200">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-up opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-up" />
            </span>
            Built for US markets · NASDAQ & NYSE
          </span>

          <h1 className="mt-6 font-display text-5xl leading-[1.02] font-bold tracking-tight text-white sm:text-6xl lg:text-7xl">
            <span className="hero-line block overflow-hidden pb-1">
              <span className="block">Feel your</span>
            </span>
            <span className="hero-line block overflow-hidden pb-1">
              <span className="block">portfolio's</span>
            </span>
            <span className="hero-line block overflow-hidden pb-2">
              <span className="block min-h-[1.05em]">
                <span className="text-gradient">{text}</span>
                <span className="ml-1 inline-block h-[0.85em] w-[3px] translate-y-[0.08em] animate-blink rounded-full bg-cyan align-baseline" />
              </span>
            </span>
          </h1>

          <p className="hero-sub mt-6 max-w-lg text-lg leading-relaxed text-mist-400">
            Search stocks, build a watchlist and track every holding with live prices — one calm, fast dashboard
            instead of five browser tabs.
          </p>

          <div className="hero-cta mt-9 flex flex-wrap items-center gap-3">
            <Link to="/register" className="btn btn-primary px-6 py-3.5 text-base">
              Start tracking free <Icon name="arrowRight" className="h-4 w-4" />
            </Link>
            <button onClick={() => scrollToId("features")} className="btn btn-ghost px-6 py-3.5 text-base">
              Explore features
            </button>
          </div>

          <div className="hero-meta mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm text-mist-500">
            {["Live US quotes", "Watchlists", "P&L tracking"].map((t) => (
              <span key={t} className="inline-flex items-center gap-2">
                <svg viewBox="0 0 24 24" className="h-4 w-4 text-up" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <path d="M5 13l4 4L19 7" />
                </svg>
                {t}
              </span>
            ))}
          </div>
        </div>

        <HeroVisual play={play} />
      </div>

      <button
        onClick={() => scrollToId("features")}
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-xs tracking-[0.25em] text-mist-500 uppercase lg:flex"
        aria-label="Scroll to features"
      >
        Scroll
        <span className="relative h-10 w-6 rounded-full border border-ink-600">
          <span className="absolute top-2 left-1/2 h-2 w-1 -translate-x-1/2 animate-bounce rounded-full bg-cyan" />
        </span>
      </button>
    </section>
  );
}
