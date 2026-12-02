import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import Icon from "./Icon";

export default function Modal({ open, onClose, title, subtitle, children }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  useGSAP(
    () => {
      if (!open) return;
      gsap.from(".modal-backdrop", { opacity: 0, duration: 0.25 });
      gsap.from(".modal-panel", { y: 30, scale: 0.96, opacity: 0, duration: 0.45, ease: "back.out(1.6)" });
    },
    { scope: ref, dependencies: [open] }
  );

  if (!open) return null;

  return createPortal(
    <div ref={ref} className="fixed inset-0 z-[90] grid place-items-center p-4" role="dialog" aria-modal="true" aria-label={title}>
      <div className="modal-backdrop absolute inset-0 bg-ink-950/75 backdrop-blur-sm" onClick={onClose} />
      <div className="modal-panel card relative w-full max-w-md p-6 shadow-2xl shadow-black/50">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-fg">{title}</h2>
            {subtitle && <p className="mt-1 text-sm text-mist-400">{subtitle}</p>}
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-mist-400 hover:bg-ink-700 hover:text-fg" aria-label="Close">
            <Icon name="close" className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body
  );
}
