import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import Logo from "../ui/Logo";

const VIDEO_SRC = "/intro.mp4";
// How much scrolling plays the whole clip: ~3 screen-heights of wheel/touch movement
const SCREENS_PER_CLIP = 3;

/**
 * Full-screen intro / outro built around /public/intro.mp4.
 *  enter: the video starts paused and the user's scrolling drives it forward
 *         (and back). Reaching the end opens the curtains onto the site.
 *  exit:  curtains close over the page → (onCovered: caller logs out) → the clip
 *         plays by itself with a goodbye line → curtains open.
 * Always dark, whatever the app theme.
 */
export default function IntroOverlay({ variant = "enter", name, onCovered, onDone }) {
  const ref = useRef(null);
  const videoRef = useRef(null);
  const barRef = useRef(null);
  const finishing = useRef(false);
  const revealRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const exit = variant === "exit";

  // Curtains in (exit) / reveal timeline (both)
  useGSAP(
    () => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) {
        onCovered?.();
        gsap.to(ref.current, { opacity: 0, duration: 0.3, delay: 0.4, onComplete: onDone });
        finishing.current = true;
        return;
      }

      if (exit) {
        gsap.set(".io-content", { opacity: 0 });
        gsap
          .timeline()
          .fromTo(".io-top", { yPercent: -100 }, { yPercent: 0, duration: 0.75, ease: "expo.inOut" })
          .fromTo(".io-bottom", { yPercent: 100 }, { yPercent: 0, duration: 0.75, ease: "expo.inOut" }, 0)
          .call(() => {
            onCovered?.();
            const v = videoRef.current;
            if (v) {
              v.currentTime = 0;
              v.play().catch(() => reveal());
            }
          })
          .to(".io-content", { opacity: 1, duration: 0.5 })
          .from(".io-bye > *", { yPercent: 110, duration: 0.8, stagger: 0.1, ease: "power4.out" }, "-=0.2");
      } else {
        onCovered?.();
      }

      // Opens the curtains; safe to call more than once
      revealRef.current = () => {
        if (finishing.current) return;
        finishing.current = true;
        gsap
          .timeline({ onComplete: onDone })
          .to([".io-content", ".io-skip", ".io-ui"], { opacity: 0, scale: 1.03, duration: 0.45, ease: "power2.in" })
          .to(".io-top", { yPercent: -100, duration: 0.9, ease: "expo.inOut" })
          .to(".io-bottom", { yPercent: 100, duration: 0.9, ease: "expo.inOut" }, "<");
      };
    },
    { scope: ref }
  );
  const reveal = () => revealRef.current?.();

  // Scroll-to-scrub (enter only)
  useEffect(() => {
    if (exit) return;
    const el = ref.current;
    const v = videoRef.current;
    if (!el || !v) return;

    let target = 0; // where the user has scrolled to (seconds)
    let shown = 0; // eased position we actually seek to
    let seeking = false;
    let raf = 0;
    let touchY = null;

    const duration = () => (Number.isFinite(v.duration) && v.duration > 0 ? v.duration : 5);
    const secondsPerPixel = () => duration() / (window.innerHeight * SCREENS_PER_CLIP);
    const nudge = (px) => {
      target = Math.min(Math.max(target + px * secondsPerPixel(), 0), duration());
      setScrolled(true);
    };

    const onWheel = (e) => {
      e.preventDefault();
      e.stopPropagation(); // keep the page underneath (and Lenis) still
      // Normalise line/page deltas to pixels
      const px = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaMode === 2 ? e.deltaY * window.innerHeight : e.deltaY;
      nudge(px);
    };
    const onTouchStart = (e) => (touchY = e.touches[0].clientY);
    const onTouchMove = (e) => {
      e.preventDefault();
      if (touchY === null) return;
      const y = e.touches[0].clientY;
      nudge((touchY - y) * 1.6);
      touchY = y;
    };
    const onKey = (e) => {
      const step = { ArrowDown: 120, PageDown: 400, " ": 400, ArrowUp: -120, PageUp: -400 }[e.key];
      if (step === undefined) return;
      e.preventDefault();
      nudge(step);
    };
    const onSeeked = () => (seeking = false);

    // Ease toward the target and only issue a new seek once the last one has landed,
    // which keeps scrubbing smooth even though the browser can't seek every frame.
    const tick = () => {
      shown += (target - shown) * 0.14;
      if (Math.abs(target - shown) < 0.002) shown = target;
      if (!seeking && Math.abs(v.currentTime - shown) > 0.015) {
        seeking = true;
        v.currentTime = shown;
      }
      if (barRef.current) barRef.current.style.transform = `scaleX(${shown / duration()})`;
      if (shown >= duration() - 0.06) reveal();
      raf = requestAnimationFrame(tick);
    };

    // Stop the page underneath from scrolling while the intro is up
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    html.style.overflow = "hidden";

    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("keydown", onKey);
    v.addEventListener("seeked", onSeeked);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("keydown", onKey);
      v.removeEventListener("seeked", onSeeked);
      html.style.overflow = prevOverflow;
    };
  }, [exit]);

  // Bounce the scroll hint until the user starts scrolling
  useGSAP(
    () => {
      if (exit) return;
      gsap.to(".io-wheel", { y: 6, opacity: 0.2, duration: 0.9, repeat: -1, ease: "power1.in" });
    },
    { scope: ref }
  );

  const skip = () => {
    videoRef.current?.pause();
    reveal();
  };

  return (
    <div ref={ref} className="force-dark fixed inset-0 z-[200] touch-none select-none" role="presentation">
      <div className="io-top absolute inset-x-0 top-0 h-1/2 bg-[#03060c]" />
      <div className="io-bottom absolute inset-x-0 bottom-0 h-1/2 bg-[#03060c]" />

      <div className="io-content absolute inset-0 overflow-hidden" aria-hidden="true">
        <video
          ref={videoRef}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}
          src={VIDEO_SRC}
          muted
          playsInline
          preload="auto"
          onLoadedData={() => setReady(true)}
          onEnded={() => exit && reveal()}
          onError={reveal}
        />
        {/* soft vignette so the UI stays readable on top of the footage */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgb(0_0_0/0.55))]" />

        {exit && (
          // Bottom-left so it never collides with the captions inside the video
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent px-8 pt-40 pb-12 sm:px-12">
            <h1 className="io-bye font-display text-3xl font-bold tracking-tight text-fg sm:text-5xl">
              <span className="block overflow-hidden pb-1">
                <span className="block">Markets saved.</span>
              </span>
              <span className="block overflow-hidden pb-1">
                <span className="block text-gradient">See you soon{name ? `, ${name}` : ""}.</span>
              </span>
            </h1>
          </div>
        )}
      </div>

      {/* Overlay UI */}
      <div className="io-ui pointer-events-none absolute inset-0">
        <div className="absolute top-6 left-6 sm:left-8">
          <Logo size={30} />
        </div>

        {!exit && (
          <div className="absolute inset-x-0 bottom-8 flex flex-col items-center gap-4">
            <div className={`flex flex-col items-center gap-2 transition-opacity duration-500 ${scrolled ? "opacity-0" : "opacity-100"}`}>
              <span className="relative flex h-10 w-6 justify-center rounded-full border-2 border-white/60">
                <span className="io-wheel mt-2 h-2 w-1 rounded-full bg-white" />
              </span>
              <span className="text-xs font-medium tracking-[0.3em] text-white/80 uppercase">Scroll to play</span>
            </div>
            <div className="h-1 w-48 overflow-hidden rounded-full bg-white/15 sm:w-64">
              <div ref={barRef} className="h-full w-full origin-left rounded-full bg-gradient-to-r from-violet to-cyan" style={{ transform: "scaleX(0)" }} />
            </div>
          </div>
        )}

        {!ready && (
          <div className="absolute inset-0 grid place-items-center">
            <span className="h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-white" />
          </div>
        )}
      </div>

      <button onClick={skip} className="io-skip absolute top-6 right-6 z-10 rounded-full border border-white/20 bg-black/40 px-4 py-1.5 text-xs font-medium tracking-wider text-white/85 uppercase backdrop-blur transition-colors hover:text-white">
        Skip
      </button>
    </div>
  );
}
