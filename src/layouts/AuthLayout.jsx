import { useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import Logo from "../components/ui/Logo";
import { useTypewriter } from "../hooks/useTypewriter";

const LINES = ["Track every holding.", "Watch every move.", "Decide with clarity."];

/** Split screen: animated brand panel on the left, the form on the right. */
export default function AuthLayout({ title, subtitle, children, footer }) {
  const ref = useRef(null);
  const { text } = useTypewriter(LINES, { typeSpeed: 60, pause: 1500 });

  useGSAP(
    () => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from(".auth-panel", { xPercent: -8, opacity: 0, duration: 1 })
        .fromTo(".auth-wave", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 2.2, stagger: 0.25, ease: "power2.inOut" }, 0.2)
        .from(".auth-form > *", { y: 24, opacity: 0, duration: 0.7, stagger: 0.07 }, 0.25);

      gsap.to(".auth-orb", { y: -20, x: 15, duration: 5, yoyo: true, repeat: -1, ease: "sine.inOut" });
    },
    { scope: ref }
  );

  return (
    <div ref={ref} className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      <aside className="auth-panel noise relative hidden overflow-hidden border-r border-line bg-ink-900 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="grid-bg absolute inset-0" />
        <div className="auth-orb absolute top-1/4 left-1/3 h-80 w-80 rounded-full bg-violet/25 blur-[100px]" />
        <div className="auth-orb absolute right-0 bottom-1/4 h-64 w-64 rounded-full bg-cyan/15 blur-[90px]" />

        <Link to="/" className="relative">
          <Logo animate />
        </Link>

        <svg className="absolute inset-x-0 top-1/2 h-64 w-full -translate-y-1/2" viewBox="0 0 600 240" preserveAspectRatio="none" aria-hidden="true">
          {[
            { d: "M0 180 C80 170 120 120 200 130 S320 70 400 80 S520 30 600 20", c: "#22d3ee", o: 0.8 },
            { d: "M0 200 C90 195 140 160 220 165 S340 120 420 125 S530 90 600 70", c: "#8b5cf6", o: 0.6 },
            { d: "M0 220 C100 215 160 195 240 198 S360 170 440 172 S540 150 600 135", c: "#2ee59d", o: 0.35 },
          ].map((w, i) => (
            <path key={i} className="auth-wave" d={w.d} fill="none" stroke={w.c} strokeOpacity={w.o} strokeWidth="2.5" pathLength="1" strokeDasharray="1" />
          ))}
        </svg>

        <div className="relative">
          <p className="font-display text-4xl leading-tight font-bold text-fg xl:text-5xl">
            <span className="text-gradient">{text}</span>
            <span className="ml-1 inline-block h-[0.8em] w-[3px] animate-blink rounded-full bg-cyan align-middle" />
          </p>
          <p className="mt-4 max-w-md text-mist-400">Your stocks, watchlist and portfolio — together in one calm dashboard.</p>
        </div>
      </aside>

      <main className="relative flex items-center justify-center px-5 py-12">
        <div className="pointer-events-none absolute top-0 right-0 h-72 w-72 rounded-full bg-violet/10 blur-[100px] lg:hidden" />
        <div className="auth-form relative w-full max-w-sm">
          <Link to="/" className="mb-10 inline-block lg:hidden">
            <Logo animate />
          </Link>
          <h1 className="font-display text-3xl font-bold tracking-tight text-fg">{title}</h1>
          <p className="mt-2 text-mist-400">{subtitle}</p>
          <div className="mt-8">{children}</div>
          {footer && <div className="mt-8 text-center text-sm text-mist-400">{footer}</div>}
        </div>
      </main>
    </div>
  );
}
