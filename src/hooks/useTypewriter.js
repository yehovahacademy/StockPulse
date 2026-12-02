import { useEffect, useState } from "react";

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Types each word, pauses, deletes it, moves to the next.
 * Pass a single-item array with loop:false to type once and stop.
 */
export function useTypewriter(words, { typeSpeed = 85, deleteSpeed = 45, pause = 1700, loop = true, startDelay = 0 } = {}) {
  const [text, setText] = useState("");
  const [index, setIndex] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const [started, setStarted] = useState(startDelay === 0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (startDelay === 0) return;
    const t = setTimeout(() => setStarted(true), startDelay);
    return () => clearTimeout(t);
  }, [startDelay]);

  useEffect(() => {
    if (!started || done || !words.length) return;
    const word = words[index % words.length];

    if (prefersReducedMotion()) {
      setText(word);
      if (!loop) setDone(true);
      return;
    }

    let timeout;
    if (!deleting && text === word) {
      if (!loop && index === words.length - 1) {
        setDone(true);
        return;
      }
      timeout = setTimeout(() => setDeleting(true), pause);
    } else if (deleting && text === "") {
      setDeleting(false);
      setIndex((i) => i + 1);
    } else {
      const next = deleting ? word.slice(0, text.length - 1) : word.slice(0, text.length + 1);
      // tiny jitter makes the typing feel human
      const jitter = deleting ? 0 : Math.random() * 40;
      timeout = setTimeout(() => setText(next), (deleting ? deleteSpeed : typeSpeed) + jitter);
    }
    return () => clearTimeout(timeout);
  }, [text, deleting, index, words, typeSpeed, deleteSpeed, pause, loop, started, done]);

  return { text, done };
}
