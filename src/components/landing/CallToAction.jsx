import { useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Logo from "../ui/Logo";
import Icon from "../ui/Icon";

gsap.registerPlugin(ScrollTrigger);

export default function CallToAction() {
  const ref = useRef(null);

  useGSAP(
    () => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: ".cta-box", start: "top 80%" } });
      tl.from(".cta-box", { scale: 0.92, opacity: 0, duration: 1, ease: "power3.out" })
        .from(".cta-box h2 > span > span", { yPercent: 110, duration: 0.9, stagger: 0.1, ease: "power4.out" }, "-=0.6")
        .from(".cta-box .cta-fade", { y: 20, opacity: 0, stagger: 0.1, duration: 0.6 }, "-=0.5")
        .fromTo(".cta-wave", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 2, ease: "power2.inOut" }, 0.2);

      gsap.to(".cta-wave-group", { x: -120, duration: 6, ease: "sine.inOut", yoyo: true, repeat: -1 });
    },
    { scope: ref }
  );

  return (
    <section ref={ref} className="px-5 pt-10 pb-16">
      <div className="cta-box noise relative mx-auto max-w-6xl overflow-hidden rounded-[2rem] border border-line bg-gradient-to-br from-ink-800 via-ink-850 to-ink-900 px-6 py-20 text-center sm:px-16">
        <div className="pointer-events-none absolute -top-32 left-1/2 h-72 w-[36rem] -translate-x-1/2 rounded-full bg-violet/25 blur-[100px]" />
        <svg className="pointer-events-none absolute inset-x-0 bottom-0 h-40 w-full opacity-60" viewBox="0 0 1200 160" preserveAspectRatio="none" aria-hidden="true">
          <g className="cta-wave-group">
            <path
              className="cta-wave"
              d="M-200 110 C-100 60 0 150 100 100 S300 40 400 90 S600 150 700 90 S900 30 1000 80 S1200 140 1400 70"
              fill="none"
              stroke="#22d3ee"
              strokeOpacity=".5"
              strokeWidth="2"
              pathLength="1"
              strokeDasharray="1"
            />
            <path
              className="cta-wave"
              d="M-200 130 C-100 90 0 160 100 125 S300 80 400 115 S600 160 700 120 S900 70 1000 105 S1200 150 1400 100"
              fill="none"
              stroke="#8b5cf6"
              strokeOpacity=".45"
              strokeWidth="2"
              pathLength="1"
              strokeDasharray="1"
            />
          </g>
        </svg>

        <h2 className="relative font-display text-4xl font-bold tracking-tight text-white sm:text-6xl">
          <span className="block overflow-hidden pb-1">
            <span className="block">Ready to feel</span>
          </span>
          <span className="block overflow-hidden pb-2">
            <span className="text-gradient block">the pulse?</span>
          </span>
        </h2>
        <p className="cta-fade relative mx-auto mt-5 max-w-xl text-lg text-mist-400">Create a free account and set up your watchlist in under a minute.</p>
        <div className="cta-fade relative mt-9 flex flex-wrap justify-center gap-3">
          <Link to="/register" className="btn btn-primary px-7 py-3.5 text-base">
            Create free account <Icon name="arrowRight" className="h-4 w-4" />
          </Link>
          <Link to="/login" className="btn btn-ghost px-7 py-3.5 text-base">
            I already have one
          </Link>
        </div>
      </div>

      <footer className="mx-auto mt-16 flex max-w-6xl flex-col items-center justify-between gap-4 border-t border-line pt-8 text-sm text-mist-500 sm:flex-row">
        <Logo size={26} />
        <p>Market data is for information only — not investment advice.</p>
        <p>© {new Date().getFullYear()} StockPulse</p>
      </footer>
    </section>
  );
}
