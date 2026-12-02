import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const STEPS = [
  {
    n: "01",
    title: "Create your account",
    body: "Sign up with your email in seconds. Your watchlist and holdings stay private to you.",
    icon: "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0",
  },
  {
    n: "02",
    title: "Build a watchlist",
    body: "Search any US stock and star it. Prices and day change update every time you open the app.",
    icon: "M12 17.3l-5.4 3.2 1.4-6.1L3.3 10l6.2-.5L12 3.8l2.5 5.7 6.2.5-4.7 4.4 1.4 6.1z",
  },
  {
    n: "03",
    title: "Track your portfolio",
    body: "Add what you own with quantity and buy price. See current value and profit or loss instantly.",
    icon: "M3 17l6-6 4 4 8-8M15 7h6v6",
  },
];

/** Desktop: section pins and the step cards slide horizontally. Mobile: stacked cards fade in. */
export default function HowItWorks() {
  const ref = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const track = ref.current.querySelector(".hiw-track");
        const distance = () => track.scrollWidth - window.innerWidth + 80;

        const tween = gsap.to(track, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: ref.current,
            start: "top top",
            end: () => `+=${distance()}`,
            scrub: 0.8,
            pin: true,
            invalidateOnRefresh: true,
          },
        });

        // Each card's icon ring draws as the card slides into the centre
        gsap.utils.toArray(".hiw-card").forEach((card) => {
          gsap.fromTo(
            card.querySelector(".hiw-ring"),
            { strokeDashoffset: 1 },
            {
              strokeDashoffset: 0,
              ease: "none",
              scrollTrigger: { trigger: card, containerAnimation: tween, start: "left 85%", end: "left 40%", scrub: true },
            }
          );
          gsap.from(card.querySelector(".hiw-num"), {
            yPercent: 60,
            opacity: 0,
            scrollTrigger: { trigger: card, containerAnimation: tween, start: "left 90%", end: "left 55%", scrub: true },
          });
        });

        gsap.to(".hiw-bar", {
          scaleX: 1,
          ease: "none",
          scrollTrigger: { trigger: ref.current, start: "top top", end: () => `+=${distance()}`, scrub: true },
        });
      });

      mm.add("(max-width: 1023px), (prefers-reduced-motion: reduce)", () => {
        gsap.set(".hiw-ring", { strokeDashoffset: 0 });
        gsap.utils.toArray(".hiw-card").forEach((card) =>
          gsap.from(card, { y: 50, opacity: 0, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: card, start: "top 85%" } })
        );
      });

      return () => mm.revert();
    },
    { scope: ref }
  );

  return (
    <section id="how" ref={ref} className="relative overflow-hidden py-24 lg:flex lg:h-screen lg:flex-col lg:justify-center lg:py-0">
      <div className="mx-auto w-full max-w-6xl px-5">
        <p className="text-sm font-semibold tracking-[0.25em] text-up uppercase">How it works</p>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-6">
          <h2 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Up and running in <span className="text-gradient">three steps.</span>
          </h2>
          <div className="hidden h-[3px] w-56 overflow-hidden rounded-full bg-ink-700 lg:block">
            <div className="hiw-bar h-full origin-left scale-x-0 bg-gradient-to-r from-violet via-cyan to-up" />
          </div>
        </div>
      </div>

      <div className="hiw-track mt-14 flex flex-col gap-5 px-5 lg:w-max lg:flex-row lg:gap-8 lg:pr-[20vw] lg:pl-[max(1.25rem,calc((100vw-72rem)/2+1.25rem))]">
        {STEPS.map((s) => (
          <article key={s.n} className="hiw-card card relative flex min-h-[20rem] flex-col justify-between overflow-hidden p-8 lg:w-[30rem]">
            <span className="hiw-num pointer-events-none absolute -top-6 right-4 font-display text-[9rem] leading-none font-bold text-white/[0.04]">
              {s.n}
            </span>
            <div className="relative h-16 w-16">
              <svg viewBox="0 0 64 64" className="absolute inset-0 -rotate-90">
                <circle cx="32" cy="32" r="29" fill="none" stroke="#1a2236" strokeWidth="3" />
                <circle className="hiw-ring" cx="32" cy="32" r="29" fill="none" stroke="url(#hiw-g)" strokeWidth="3" strokeLinecap="round" pathLength="1" strokeDasharray="1" strokeDashoffset="1" />
                <defs>
                  <linearGradient id="hiw-g" x1="0" x2="1">
                    <stop offset="0" stopColor="#8b5cf6" />
                    <stop offset="1" stopColor="#22d3ee" />
                  </linearGradient>
                </defs>
              </svg>
              <svg viewBox="0 0 24 24" className="absolute inset-0 m-auto h-6 w-6 text-white" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d={s.icon} />
              </svg>
            </div>
            <div className="relative">
              <p className="num text-sm text-cyan">Step {s.n}</p>
              <h3 className="mt-2 font-display text-2xl font-semibold text-white">{s.title}</h3>
              <p className="mt-3 leading-relaxed text-mist-400">{s.body}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
