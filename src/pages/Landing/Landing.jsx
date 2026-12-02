import { useEffect, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import LandingNav from "../../components/landing/LandingNav";
import Hero from "../../components/landing/Hero";
import Marquee from "../../components/landing/Marquee";
import Features from "../../components/landing/Features";
import ScrollStory from "../../components/landing/ScrollStory";
import HowItWorks from "../../components/landing/HowItWorks";
import CallToAction from "../../components/landing/CallToAction";
import { useSmoothScroll } from "../../hooks/useSmoothScroll";
import { useIntro } from "../../context/IntroContext";

export default function Landing() {
  const ref = useRef(null);
  // The global intro film (IntroContext) covers the page on load — start the hero once it's gone
  const { playing } = useIntro();
  const introDone = !playing;

  useSmoothScroll();

  useGSAP(
    () => {
      if (!introDone) return;
      gsap.from(".landing-nav", { y: -40, opacity: 0, duration: 0.9, ease: "power4.out" });
    },
    { scope: ref, dependencies: [introDone] }
  );

  // Pinned sections measure layout — refresh once fonts are in
  useEffect(() => {
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    window.scrollTo(0, 0);
  }, []);

  return (
    // The landing page is designed dark — it stays dark whatever the app theme
    <div ref={ref} className="force-dark relative min-h-screen bg-ink-950">
      <LandingNav />
      <main>
        <Hero play={introDone} />
        <Marquee />
        <Features />
        <ScrollStory />
        <HowItWorks />
        <CallToAction />
      </main>
    </div>
  );
}
