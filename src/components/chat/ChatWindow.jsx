import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useAuth } from "../../context/AuthContext";
import { MAX_MESSAGE_LENGTH, useChat } from "../../context/ChatContext";
import { firstName, greeting } from "../../utils/format";
import Icon from "../ui/Icon";
import Markdown from "./Markdown";

export const DEFAULT_SUGGESTIONS = [
  { icon: "portfolio", title: "Portfolio check-up", prompt: "How is my portfolio doing? Give me a quick summary of my holdings." },
  { icon: "pie", title: "Concentration risk", prompt: "Which holding is my biggest position, and am I too concentrated in it?" },
  { icon: "watchlist", title: "Watchlist rundown", prompt: "Summarize the stocks on my watchlist." },
  { icon: "history", title: "Price history", prompt: "How has AAPL moved over the last month?" },
];

const timeOf = (ts) => new Date(ts).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

/** Gradient orb used as the assistant's avatar; spins a ring while it's thinking. */
export function AssistantAvatar({ size = "md", thinking = false }) {
  const dims = { sm: "h-7 w-7 rounded-lg", md: "h-9 w-9 rounded-xl", lg: "h-16 w-16 rounded-2xl" }[size];
  const icon = { sm: "h-3.5 w-3.5", md: "h-[18px] w-[18px]", lg: "h-8 w-8" }[size];
  return (
    <span className={`relative grid shrink-0 place-items-center ${dims}`}>
      {thinking && <span className="chat-orb-ring absolute -inset-[3px] rounded-[inherit]" aria-hidden="true" />}
      <span className={`relative grid h-full w-full place-items-center bg-gradient-to-br from-violet via-[#6d5cff] to-cyan text-white shadow-lg shadow-violet/30 ${dims}`}>
        <Icon name="sparkles" className={icon} strokeWidth={1.7} />
      </span>
    </span>
  );
}

function Welcome({ suggestions, onPick, compact }) {
  const { user } = useAuth();
  const ref = useRef(null);

  useGSAP(
    () => {
      gsap.from(".welcome-in", { y: 16, opacity: 0, duration: 0.6, stagger: 0.07, ease: "power3.out", clearProps: "all" });
    },
    { scope: ref }
  );

  return (
    <div ref={ref} className={`mx-auto flex w-full max-w-2xl flex-col items-center text-center ${compact ? "py-3" : "py-10"}`}>
      <div className={`welcome-in relative ${compact ? "mb-4" : "mb-5"}`}>
        <span className="absolute inset-0 animate-ping rounded-2xl bg-violet/20 [animation-duration:2.4s]" />
        <AssistantAvatar size="lg" />
      </div>
      <h2 className={`welcome-in font-display font-bold tracking-tight text-fg ${compact ? "text-xl" : "text-2xl sm:text-3xl"}`}>
        {greeting()}, <span className="text-gradient">{firstName(user)}</span>
      </h2>
      <p className={`welcome-in mt-2 max-w-md text-mist-400 ${compact ? "text-sm" : ""}`}>
        I can read your portfolio and watchlist and look up market data. What would you like to know?
      </p>

      <div className={`grid w-full gap-2.5 ${compact ? "mt-5 grid-cols-2" : "mt-7 sm:grid-cols-2"}`}>
        {suggestions.map((s) => (
          <button
            key={s.prompt}
            type="button"
            onClick={() => onPick(s.prompt)}
            className={`welcome-in group flex items-start rounded-2xl border border-line bg-ink-900/60 text-left transition-[border-color,background-color,translate] duration-200 hover:-translate-y-0.5 hover:border-violet/40 hover:bg-ink-800 ${
              compact ? "flex-col gap-2.5 p-3" : "gap-3 p-3.5"
            }`}
          >
            <span className={`grid shrink-0 place-items-center border border-line bg-ink-800 text-violet transition-colors group-hover:border-violet/30 group-hover:text-cyan ${compact ? "h-8 w-8 rounded-lg" : "h-9 w-9 rounded-xl"}`}>
              <Icon name={s.icon} className={compact ? "h-4 w-4" : "h-[18px] w-[18px]"} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-fg">{s.title}</span>
              <span className="mt-0.5 line-clamp-2 block text-xs leading-snug text-mist-400">{s.prompt}</span>
            </span>
            {!compact && (
              <Icon name="arrowRight" className="mt-1 h-4 w-4 shrink-0 -translate-x-1 text-mist-500 opacity-0 transition-all group-hover:translate-x-0 group-hover:text-cyan group-hover:opacity-100" />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard blocked; nothing useful to do */
    }
  };
  return (
    <button type="button" onClick={onCopy} className="chat-action" title="Copy" aria-label="Copy reply">
      <Icon name={copied ? "check" : "copy"} className={`h-3.5 w-3.5 ${copied ? "text-up" : ""}`} strokeWidth={2} />
      <span>{copied ? "Copied" : "Copy"}</span>
    </button>
  );
}

function Message({ message, isLast, animate, onRetry, pending }) {
  const ref = useRef(null);

  useGSAP(
    () => {
      if (!animate) return;
      gsap.from(ref.current, {
        y: 14,
        opacity: 0,
        x: message.role === "user" ? 10 : 0,
        duration: 0.45,
        ease: "power3.out",
        clearProps: "all",
      });
    },
    { scope: ref }
  );

  if (message.role === "user") {
    return (
      <div ref={ref} className="flex justify-end">
        <div className="max-w-[85%]">
          <div className="rounded-2xl rounded-br-md bg-gradient-to-br from-violet to-[#6d5cff] px-4 py-2.5 text-[0.925rem] leading-relaxed whitespace-pre-wrap text-white shadow-lg shadow-violet/20 [overflow-wrap:anywhere]">
            {message.text}
          </div>
          <p className="mt-1 pr-1 text-right text-[11px] text-mist-500">{timeOf(message.createdAt)}</p>
        </div>
      </div>
    );
  }

  if (message.error) {
    return (
      <div ref={ref} className="flex gap-3">
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-down/12 text-down">
          <Icon name="alert" className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1 rounded-2xl rounded-tl-md border border-down/25 bg-down/[0.06] px-4 py-3">
          <p className="text-sm font-semibold text-fg">Couldn't get an answer</p>
          <p className="mt-0.5 text-sm text-mist-400">{message.text}</p>
          {isLast && (
            <button type="button" onClick={onRetry} disabled={pending} className="btn btn-ghost mt-3 !px-3 !py-1.5 text-xs">
              <Icon name="refresh" className="h-3.5 w-3.5" /> Try again
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div ref={ref} className="group flex gap-3">
      <AssistantAvatar size="sm" />
      <div className="min-w-0 flex-1">
        <p className="mb-1.5 flex items-center gap-2 text-xs">
          <span className="font-semibold text-fg">StockPulse AI</span>
          <span className="text-mist-500">{timeOf(message.createdAt)}</span>
        </p>
        <Markdown text={message.text} />
        <div className={`mt-2 flex items-center gap-1 transition-opacity ${isLast ? "opacity-100" : "opacity-0 group-hover:opacity-100 focus-within:opacity-100"}`}>
          <CopyButton text={message.text} />
          {isLast && (
            <button type="button" onClick={onRetry} disabled={pending} className="chat-action" title="Regenerate" aria-label="Regenerate reply">
              <Icon name="refresh" className="h-3.5 w-3.5" strokeWidth={2} />
              <span>Regenerate</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

const THINKING_STEPS = [
  { after: 0, text: "Thinking" },
  { after: 3500, text: "Checking your data" },
  { after: 12000, text: "Still working, live lookups can take a moment" },
];

function Typing() {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const timers = THINKING_STEPS.slice(1).map((s, i) => setTimeout(() => setStep(i + 1), s.after));
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <div className="flex gap-3" role="status" aria-live="polite">
      <AssistantAvatar size="sm" thinking />
      <div className="flex items-center gap-3 rounded-2xl rounded-tl-md border border-line bg-ink-900/60 px-4 py-3">
        <span className="flex gap-1" aria-hidden="true">
          {[0, 1, 2].map((d) => (
            <span key={d} className="chat-dot h-1.5 w-1.5 rounded-full bg-gradient-to-br from-violet to-cyan" style={{ animationDelay: `${d * 0.16}s` }} />
          ))}
        </span>
        <span className="chat-shimmer text-xs font-medium">{THINKING_STEPS[step].text}…</span>
      </div>
    </div>
  );
}

function Composer({ onSend, onStop, pending, autoFocus, large }) {
  const [value, setValue] = useState("");
  const ref = useRef(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  }, [value]);

  useEffect(() => {
    if (autoFocus) ref.current?.focus();
  }, [autoFocus]);

  const submit = (e) => {
    e?.preventDefault();
    if (pending) return;
    if (onSend(value)) setValue("");
  };

  const onKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) submit(e);
  };

  const remaining = MAX_MESSAGE_LENGTH - value.length;
  const canSend = value.trim().length > 0 && !pending;

  return (
    <form onSubmit={submit} className={`border-t border-line bg-ink-900/40 ${large ? "px-5 pt-4 pb-3 sm:px-8" : "px-3 pt-3 pb-2.5"}`}>
      <div className={`mx-auto ${large ? "max-w-3xl" : ""}`}>
        <div className="flex items-end gap-2 rounded-2xl border border-line bg-ink-900 p-1.5 pl-3.5 transition-[border-color,box-shadow] duration-200 focus-within:border-violet/60 focus-within:shadow-[0_0_0_4px_color-mix(in_oklab,var(--color-violet)_16%,transparent)]">
          <textarea
            ref={ref}
            rows={1}
            value={value}
            maxLength={MAX_MESSAGE_LENGTH}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Ask about your portfolio, a stock, or the market…"
            aria-label="Message StockPulse AI"
            className="max-h-[180px] min-h-[2.5rem] flex-1 resize-none bg-transparent py-2 text-[0.925rem] leading-relaxed text-fg outline-none placeholder:text-mist-500 focus-visible:outline-none"
          />
          {pending ? (
            <button type="button" onClick={onStop} className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-line bg-ink-700 text-fg transition-colors hover:border-down/40 hover:text-down" title="Stop" aria-label="Stop generating">
              <Icon name="stop" className="h-4 w-4" strokeWidth={2.2} />
            </button>
          ) : (
            <button
              type="submit"
              disabled={!canSend}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-violet via-[#6d5cff] to-cyan text-white shadow-lg shadow-violet/30 transition-[opacity,scale,box-shadow] duration-200 enabled:hover:shadow-cyan/40 enabled:active:scale-95 disabled:opacity-35 disabled:shadow-none"
              title="Send"
              aria-label="Send message"
            >
              <Icon name="arrowUp" className="h-[18px] w-[18px]" strokeWidth={2.2} />
            </button>
          )}
        </div>
        <div className="mt-2 flex items-center justify-between gap-3 px-1 text-[11px] text-mist-500">
          <span className={large ? "hidden sm:inline" : "hidden"}>
            <kbd className="chat-kbd">Enter</kbd> to send · <kbd className="chat-kbd">Shift</kbd> + <kbd className="chat-kbd">Enter</kbd> for a new line
          </span>
          <span className={`flex items-center gap-1.5 ${large ? "sm:ml-auto" : "mx-auto"}`}>
            {remaining < 200 && <span className={`num ${remaining < 50 ? "text-down" : "text-amber"}`}>{remaining}</span>}
            <Icon name="shield" className="h-3 w-3" /> AI can make mistakes. Not financial advice.
          </span>
        </div>
      </div>
    </form>
  );
}

/**
 * The chat itself. `variant="panel"` is the floating window; `variant="page"` is /assistant.
 */
export default function ChatWindow({ variant = "panel", suggestions = DEFAULT_SUGGESTIONS, headerActions, autoFocus = false }) {
  const { messages, pending, send, regenerate, stop, clear } = useChat();
  const page = variant === "page";
  const scrollRef = useRef(null);
  const stickRef = useRef(true);
  const [showJump, setShowJump] = useState(false);
  // Only messages created after this window opened animate in
  const [mountedAt] = useState(() => Date.now());

  const scrollToBottom = useCallback((behavior = "smooth") => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior });
  }, []);

  useLayoutEffect(() => {
    if (messages.length) scrollToBottom("auto");
    // only on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (stickRef.current) scrollToBottom();
  }, [messages.length, pending, scrollToBottom]);

  const onScroll = () => {
    const el = scrollRef.current;
    const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
    stickRef.current = nearBottom;
    setShowJump(!nearBottom);
  };

  const onSend = (text) => {
    stickRef.current = true;
    return send(text);
  };

  const empty = messages.length === 0;
  const lastId = messages.at(-1)?.id;

  return (
    <div className="relative flex h-full min-h-0 flex-col">
      {/* Header */}
      <div className={`flex shrink-0 items-center gap-3 border-b border-line ${page ? "px-5 py-4 sm:px-6" : "px-4 py-3"}`}>
        <AssistantAvatar thinking={pending} />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2 font-display font-semibold tracking-tight text-fg">
            StockPulse AI
            <span className="rounded-md border border-violet/30 bg-violet/10 px-1.5 py-px text-[10px] font-semibold tracking-wider text-violet uppercase">Beta</span>
          </p>
          <p className="flex items-center gap-1.5 text-xs text-mist-400">
            <span className="relative flex h-1.5 w-1.5">
              <span className={`absolute inline-flex h-full w-full rounded-full ${pending ? "animate-ping bg-cyan opacity-70" : "bg-up"}`} />
              <span className={`relative inline-flex h-1.5 w-1.5 rounded-full ${pending ? "bg-cyan" : "bg-up"}`} />
            </span>
            {pending ? "Working on it…" : "Connected to your portfolio"}
          </p>
        </div>
        <div className="flex items-center gap-1">
          {!empty && (
            <button type="button" onClick={clear} className="chat-icon-btn" title="New chat" aria-label="Start a new chat">
              <Icon name="compose" className="h-[18px] w-[18px]" />
              {page && <span className="hidden text-xs font-medium sm:inline">New chat</span>}
            </button>
          )}
          {headerActions}
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} onScroll={onScroll} className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain">
        {page && <div className="grid-bg pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />}
        <div className={`relative ${page ? "px-5 py-6 sm:px-8" : "px-4 py-5"}`}>
          {empty ? (
            <Welcome suggestions={suggestions} onPick={onSend} compact={!page} />
          ) : (
            <div className={`mx-auto flex flex-col gap-6 ${page ? "max-w-3xl" : ""}`} aria-live="polite">
              {messages.map((m) => (
                <Message
                  key={m.id}
                  message={m}
                  isLast={m.id === lastId && m.role === "assistant"}
                  animate={m.createdAt > mountedAt}
                  onRetry={regenerate}
                  pending={pending}
                />
              ))}
              {pending && <Typing />}
            </div>
          )}
        </div>
      </div>

      {showJump && !empty && (
        <button
          type="button"
          onClick={() => {
            stickRef.current = true;
            scrollToBottom();
          }}
          className="glass absolute bottom-28 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-mist-200 shadow-lg shadow-black/30 hover:text-fg"
        >
          <Icon name="arrowDown" className="h-3.5 w-3.5" /> Latest
        </button>
      )}

      <Composer onSend={onSend} onStop={stop} pending={pending} autoFocus={autoFocus} large={page} />
    </div>
  );
}
