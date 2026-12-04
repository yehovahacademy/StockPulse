import { useCallback, useEffect, useMemo, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useChat } from "../../context/ChatContext";
import Icon from "../ui/Icon";
import ChatWindow, { DEFAULT_SUGGESTIONS } from "./ChatWindow";

const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);

/**
 * Floating "Ask AI" button + slide-up chat panel, available on every app page.
 * Hidden on /assistant, which shows the same conversation full-size.
 * Shortcut: ⌘/Ctrl + J toggles it, Esc closes it.
 */
export default function ChatLauncher() {
  const { open, setOpen, pending } = useChat();
  const location = useLocation();
  const navigate = useNavigate();
  const panelRef = useRef(null);
  const buttonRef = useRef(null);
  const closingRef = useRef(false);

  const onAssistantPage = location.pathname.startsWith("/assistant");
  const symbol = decodeURIComponent(location.pathname.match(/^\/stocks\/([^/]+)/)?.[1] ?? "").toUpperCase();

  // On a stock's page, lead with a question about that stock
  const suggestions = useMemo(
    () =>
      symbol
        ? [
            { icon: "stocks", title: `About ${symbol}`, prompt: `Give me a quick overview of ${symbol}: latest price, recent trend, and anything notable.` },
            ...DEFAULT_SUGGESTIONS.slice(0, 3),
          ]
        : DEFAULT_SUGGESTIONS,
    [symbol]
  );

  const close = useCallback(() => {
    if (!panelRef.current || closingRef.current) return setOpen(false);
    closingRef.current = true;
    gsap.to(panelRef.current, {
      opacity: 0,
      y: 18,
      scale: 0.97,
      duration: 0.22,
      ease: "power2.in",
      onComplete: () => {
        closingRef.current = false;
        setOpen(false);
      },
    });
  }, [setOpen]);

  // Panel entrance
  useGSAP(
    () => {
      if (!open || !panelRef.current) return;
      gsap.fromTo(
        panelRef.current,
        { opacity: 0, y: 24, scale: 0.96, transformOrigin: "bottom right" },
        { opacity: 1, y: 0, scale: 1, duration: 0.42, ease: "power3.out", clearProps: "transform,opacity" }
      );
    },
    { dependencies: [open] }
  );

  // Launcher button pops in
  useGSAP(
    () => {
      if (open || onAssistantPage || !buttonRef.current) return;
      gsap.fromTo(buttonRef.current, { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.45, ease: "back.out(2)", clearProps: "transform,opacity" });
    },
    { dependencies: [open, onAssistantPage] }
  );

  useEffect(() => {
    if (onAssistantPage) setOpen(false);
  }, [onAssistantPage, setOpen]);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "j" && !onAssistantPage) {
        e.preventDefault();
        if (open) close();
        else setOpen(true);
      } else if (e.key === "Escape" && open) {
        close();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close, setOpen, onAssistantPage]);

  if (onAssistantPage) return null;

  return (
    <>
      {open && (
        <div
          ref={panelRef}
          role="dialog"
          aria-label="StockPulse AI assistant"
          className="glass max-sm:!bg-ink-900 fixed inset-0 z-[80] flex flex-col overflow-hidden shadow-2xl shadow-black/50 sm:inset-auto sm:right-6 sm:bottom-6 sm:h-[min(700px,calc(100dvh-3rem))] sm:w-[440px] sm:rounded-3xl"
        >
          {/* soft colour wash behind the header */}
          <div className="pointer-events-none absolute -top-24 left-1/2 h-48 w-[120%] -translate-x-1/2 rounded-full bg-gradient-to-r from-violet/20 via-[#6d5cff]/10 to-cyan/20 blur-3xl" aria-hidden="true" />
          <ChatWindow
            variant="panel"
            suggestions={suggestions}
            autoFocus
            headerActions={
              <>
                <button type="button" onClick={() => navigate("/assistant")} className="chat-icon-btn hidden sm:inline-flex" title="Open full screen" aria-label="Open the assistant full screen">
                  <Icon name="expand" className="h-[17px] w-[17px]" />
                </button>
                <button type="button" onClick={close} className="chat-icon-btn" title="Close (Esc)" aria-label="Close assistant">
                  <Icon name="close" className="h-[18px] w-[18px]" />
                </button>
              </>
            }
          />
        </div>
      )}

      {!open && (
        <button
          ref={buttonRef}
          type="button"
          onClick={() => setOpen(true)}
          className="group fixed right-5 bottom-5 z-[80] sm:right-6 sm:bottom-6"
          aria-label="Open StockPulse AI assistant"
          title={`Ask StockPulse AI (${isMac ? "⌘" : "Ctrl"} J)`}
        >
          <span className="chat-launcher-glow absolute inset-0 rounded-2xl opacity-60 transition-opacity duration-300 group-hover:opacity-100" aria-hidden="true" />
          <span className="relative flex h-14 items-center gap-2.5 rounded-2xl bg-gradient-to-br from-violet via-[#6d5cff] to-cyan px-4 text-white shadow-xl shadow-violet/30 ring-1 ring-white/20 transition-[translate] duration-200 group-hover:-translate-y-0.5">
            <Icon name="sparkles" className="h-6 w-6" strokeWidth={1.7} />
            <span className="hidden pr-1 text-sm font-semibold sm:inline">Ask AI</span>
            {pending && (
              <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan opacity-75" />
                <span className="relative inline-flex h-3.5 w-3.5 rounded-full border-2 border-ink-950 bg-cyan" />
              </span>
            )}
          </span>
        </button>
      )}
    </>
  );
}
