import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import IntroOverlay from "../components/intro/IntroOverlay";

const ENABLED_KEY = "stockpulse_intro_enabled";
const IntroContext = createContext(null);

/**
 * Plays the intro film:
 *  - "enter" EVERY time the website is opened or reloaded (always, can't be switched off)
 *  - "enter" again after logging in / signing up, and "exit" on logout
 * The header switch only turns off those login/logout replays (saved in localStorage).
 */
export function IntroProvider({ children }) {
  const [enabled, setEnabled] = useState(() => localStorage.getItem(ENABLED_KEY) !== "0");
  // Opening the site always starts with the intro (covered from the first frame, so no flash)
  const [run, setRun] = useState({ id: 0, variant: "enter" });
  const callbacks = useRef({});

  const play = useCallback(
    (variant = "enter", { onCovered, name } = {}) => {
      if (!enabled) {
        onCovered?.();
        return;
      }
      callbacks.current = { onCovered };
      setRun((r) => ({ id: (r?.id ?? 0) + 1, variant, name }));
    },
    [enabled]
  );

  const setIntroEnabled = useCallback((on) => {
    localStorage.setItem(ENABLED_KEY, on ? "1" : "0");
    setEnabled(on);
  }, []);

  const onCovered = useCallback(() => {
    callbacks.current.onCovered?.();
    callbacks.current.onCovered = null;
  }, []);
  const onDone = useCallback(() => setRun(null), []);

  const value = useMemo(() => ({ playing: Boolean(run), play, enabled, setIntroEnabled }), [run, play, enabled, setIntroEnabled]);

  return (
    <IntroContext.Provider value={value}>
      {children}
      {run && <IntroOverlay key={run.id} variant={run.variant} name={run.name} onCovered={onCovered} onDone={onDone} />}
    </IntroContext.Provider>
  );
}

export function useIntro() {
  const ctx = useContext(IntroContext);
  if (!ctx) throw new Error("useIntro must be used inside <IntroProvider>");
  return ctx;
}
