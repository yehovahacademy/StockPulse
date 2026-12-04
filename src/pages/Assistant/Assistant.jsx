import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useChat } from "../../context/ChatContext";
import ChatWindow from "../../components/chat/ChatWindow";
import Icon from "../../components/ui/Icon";

// What the assistant can actually reach (the MCP server's tools), each with a ready-made question
const CAPABILITIES = [
  { icon: "portfolio", title: "Your portfolio", detail: "Holdings, quantities, average cost", prompt: "Show my portfolio holdings in a table." },
  { icon: "watchlist", title: "Your watchlist", detail: "Every stock you follow", prompt: "What's on my watchlist?" },
  { icon: "pulse", title: "Latest quotes", detail: "Most recent trading-day prices", prompt: "What's the latest quote for MSFT?" },
  { icon: "history", title: "Price history", detail: "OHLCV between any two dates", prompt: "How did NVDA trade over the last two weeks?" },
  { icon: "globe", title: "Market snapshot", detail: "The whole market on a given day", prompt: "Give me a market snapshot for the last trading day." },
  { icon: "calendar", title: "Corporate actions", detail: "Dividends, splits and bonuses", prompt: "Any recent dividends or splits for AAPL?" },
];

export default function Assistant() {
  const { send, pending } = useChat();
  const ref = useRef(null);

  useGSAP(
    () => {
      gsap.from(".cap-in", { x: 16, opacity: 0, duration: 0.5, stagger: 0.05, delay: 0.15, ease: "power3.out", clearProps: "all" });
    },
    { scope: ref }
  );

  return (
    <div ref={ref} className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
      <section className="card relative h-[calc(100dvh-8.5rem)] min-h-[540px] overflow-hidden">
        <div className="pointer-events-none absolute -top-32 left-1/2 h-64 w-[80%] -translate-x-1/2 rounded-full bg-gradient-to-r from-violet/15 via-[#6d5cff]/10 to-cyan/15 blur-3xl" aria-hidden="true" />
        <ChatWindow variant="page" autoFocus />
      </section>

      <aside className="no-scrollbar hidden h-[calc(100dvh-8.5rem)] min-h-[540px] flex-col gap-4 overflow-y-auto xl:flex">
        <div className="card cap-in shrink-0 p-5">
          <p className="text-[11px] font-semibold tracking-[0.2em] text-cyan uppercase">What I can see</p>
          <p className="mt-1 text-sm text-mist-400">Live tools the assistant calls for you. Click one to try it.</p>
          <ul className="mt-4 space-y-1">
            {CAPABILITIES.map((c) => (
              <li key={c.title} className="cap-in">
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => send(c.prompt)}
                  className="group flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-ink-700/60 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-line bg-ink-900 text-violet transition-colors group-hover:text-cyan">
                    <Icon name={c.icon} className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-fg">{c.title}</span>
                    <span className="block truncate text-xs text-mist-500">{c.detail}</span>
                  </span>
                  <Icon name="arrowRight" className="h-3.5 w-3.5 text-mist-500 opacity-0 transition-opacity group-hover:opacity-100" />
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="card cap-in shrink-0 p-5">
          <div className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-up/10 text-up">
              <Icon name="lock" className="h-4 w-4" />
            </span>
            <p className="font-semibold text-fg">Private to you</p>
          </div>
          <p className="mt-2.5 text-sm leading-relaxed text-mist-400">
            The assistant uses your own session, so it only ever reads <span className="text-mist-200">your</span> portfolio and watchlist. This conversation is
            cleared when you log out.
          </p>
          <p className="mt-3 border-t border-line pt-3 text-xs text-mist-500">
            Press <kbd className="chat-kbd">{/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘" : "Ctrl"} J</kbd> on any page to open the assistant.
          </p>
        </div>

      </aside>
    </div>
  );
}
