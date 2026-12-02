import { createContext, useCallback, useContext, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

const ToastContext = createContext(null);

function Toast({ toast, onDone }) {
  const ref = useRef(null);
  const tone = {
    success: { bar: "bg-up", badge: "bg-up/15 text-up", icon: "M5 13l4 4L19 7" },
    error: { bar: "bg-down", badge: "bg-down/15 text-down", icon: "M6 18L18 6M6 6l12 12" },
    info: { bar: "bg-cyan", badge: "bg-cyan/15 text-cyan", icon: "M12 8h.01M11 12h1v4h1" },
  }[toast.type ?? "info"];

  useGSAP(() => {
    const tl = gsap.timeline({ onComplete: onDone });
    tl.from(ref.current, { x: 60, opacity: 0, duration: 0.45, ease: "power3.out" })
      .from(ref.current.querySelector(".toast-progress"), { scaleX: 1, duration: 0 }, 0)
      .to(ref.current.querySelector(".toast-progress"), { scaleX: 0, duration: 3.6, ease: "none" })
      .to(ref.current, { x: 40, opacity: 0, duration: 0.3, ease: "power2.in" });
  });

  return (
    <div ref={ref} className="glass relative w-80 overflow-hidden rounded-2xl px-4 py-3 shadow-2xl shadow-black/40">
      <div className="flex items-start gap-3">
        <span className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full ${tone.badge}`}>
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d={tone.icon} />
          </svg>
        </span>
        <div className="min-w-0">
          {toast.title && <p className="text-sm font-semibold text-fg">{toast.title}</p>}
          <p className="text-sm text-mist-200">{toast.message}</p>
        </div>
      </div>
      <span className={`toast-progress absolute bottom-0 left-0 h-0.5 w-full origin-left ${tone.bar}`} />
    </div>
  );
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const idRef = useRef(0);

  const remove = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const push = useCallback((type, message, title) => {
    const id = ++idRef.current;
    setToasts((t) => [...t.slice(-3), { id, type, message, title }]);
  }, []);

  const api = useRef({
    success: (m, t) => push("success", m, t),
    error: (m, t) => push("error", m, t),
    info: (m, t) => push("info", m, t),
  }).current;

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="pointer-events-none fixed right-5 bottom-5 z-[100] flex flex-col gap-3" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className="pointer-events-auto">
            <Toast toast={t} onDone={() => remove(t.id)} />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside <ToastProvider>");
  return ctx;
}
