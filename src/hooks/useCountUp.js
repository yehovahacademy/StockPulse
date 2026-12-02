import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

/** Animates a number from its previous value to `value` (GSAP tween). */
export function useCountUp(value, { duration = 1.4, delay = 0 } = {}) {
  const [display, setDisplay] = useState(0);
  const state = useRef({ v: 0 });

  useEffect(() => {
    if (value === null || value === undefined || Number.isNaN(value)) return;
    const tween = gsap.to(state.current, {
      v: value,
      duration,
      delay,
      ease: "power3.out",
      onUpdate: () => setDisplay(state.current.v),
    });
    return () => tween.kill();
  }, [value, duration, delay]);

  return value === null || value === undefined ? null : display;
}
