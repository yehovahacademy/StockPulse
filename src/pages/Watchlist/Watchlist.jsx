import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { useAsync } from "../../hooks/useAsync";
import { addToWatchlist, getWatchlist, removeFromWatchlist } from "../../services/watchlistService";
import { getQuotes } from "../../services/stockService";
import { getErrorMessage } from "../../services/api";
import { formatUSD, formatSigned, trendClass } from "../../utils/format";
import PageHeader from "../../components/ui/PageHeader";
import { ChangeBadge, SymbolAvatar } from "../../components/ui/StockBits";
import { EmptyState, ErrorState, Spinner, Skeleton } from "../../components/ui/States";
import Icon from "../../components/ui/Icon";

export default function Watchlist() {
  const { user } = useAuth();
  const toast = useToast();
  const ref = useRef(null);
  const [symbol, setSymbol] = useState("");
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState(null);

  const list = useAsync(() => getWatchlist(), [user.id]);
  const symbols = useMemo(() => (list.data ?? []).map((w) => w.symbol), [list.data]);
  const quotes = useAsync(() => getQuotes(symbols), [symbols.join(",")], { initial: {} });

  useGSAP(
    () => {
      if (!list.data?.length) return;
      gsap.from(".watch-card", { y: 30, opacity: 0, scale: 0.97, duration: 0.6, stagger: 0.06, ease: "power3.out", clearProps: "all" });
    },
    { scope: ref, dependencies: [Boolean(list.data?.length)] }
  );

  const onAdd = async (e) => {
    e.preventDefault();
    const s = symbol.trim().toUpperCase();
    if (!s) return;
    if (symbols.includes(s)) {
      toast.info(`${s} is already on your watchlist`);
      return;
    }
    setAdding(true);
    try {
      await addToWatchlist(s);
      toast.success(`${s} added to watchlist`);
      setSymbol("");
      await list.reload();
    } catch (err) {
      toast.error(getErrorMessage(err), `Couldn't add ${s}`);
    } finally {
      setAdding(false);
    }
  };

  const onRemove = async (s, el) => {
    setRemoving(s);
    try {
      await removeFromWatchlist(s);
      // Animate the card out, then drop it from state
      await gsap.to(el, { scale: 0.9, opacity: 0, y: -10, duration: 0.35, ease: "power2.in" });
      list.setData((d) => d.filter((w) => w.symbol !== s));
      toast.success(`${s} removed from watchlist`);
    } catch (err) {
      toast.error(getErrorMessage(err), `Couldn't remove ${s}`);
    } finally {
      setRemoving(null);
    }
  };

  return (
    <div ref={ref}>
      <PageHeader
        eyebrow="Following"
        title="Watchlist"
        subtitle="Stocks you're keeping an eye on, with today's price and move."
        actions={
          <form onSubmit={onAdd} className="flex gap-2">
            <input value={symbol} onChange={(e) => setSymbol(e.target.value)} placeholder="Symbol, e.g. NVDA" className="input w-52 uppercase placeholder:normal-case" aria-label="Symbol to add" />
            <button className="btn btn-primary" disabled={adding || !symbol.trim()}>
              {adding ? <Spinner className="h-4 w-4" /> : <Icon name="plus" className="h-4 w-4" />} Add
            </button>
          </form>
        }
      />

      {list.loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="card space-y-4 p-5">
              <div className="flex items-center gap-3">
                <Skeleton className="h-10 w-10 rounded-xl" />
                <Skeleton className="h-4 w-24" />
              </div>
              <Skeleton className="h-7 w-32" />
            </div>
          ))}
        </div>
      ) : list.error ? (
        <div className="card">
          <ErrorState message={list.error} onRetry={list.reload} />
        </div>
      ) : !list.data?.length ? (
        <div className="card">
          <EmptyState
            icon="watchlist"
            title="Nothing here yet"
            message="Add a symbol above, or star stocks from the Stocks page."
            action={
              <Link to="/stocks" className="btn btn-ghost !py-2 text-sm">
                Browse stocks
              </Link>
            }
          />
        </div>
      ) : (
        <>
          {quotes.error && (
            <div className="mb-4 flex items-center gap-3 rounded-xl border border-amber/25 bg-amber/10 px-4 py-2.5 text-sm text-amber">
              <p>Live prices unavailable: {quotes.error}</p>
              <button onClick={quotes.reload} disabled={quotes.loading} className="ml-auto shrink-0 rounded-lg border border-amber/30 px-2.5 py-1 text-xs font-semibold hover:bg-amber/10 disabled:opacity-50">{quotes.loading ? "Retrying…" : "Retry"}</button>
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {list.data.map((w) => {
              const q = quotes.data?.[w.symbol];
              return (
                <article key={w.id} className="watch-card card group relative overflow-hidden p-5 transition-[translate,border-color,box-shadow] duration-300 hover:-translate-y-1 hover:border-ink-600 hover:shadow-xl hover:shadow-black/30">
                  <div
                    className={`pointer-events-none absolute -top-12 -right-12 h-32 w-32 rounded-full blur-2xl transition-opacity duration-500 group-hover:opacity-100 ${
                      (q?.changePercent ?? 0) < 0 ? "bg-down/15" : "bg-up/15"
                    } opacity-50`}
                  />
                  <div className="relative flex items-start justify-between">
                    <Link to={`/stocks/${w.symbol}`} className="flex min-w-0 items-center gap-3">
                      <SymbolAvatar symbol={w.symbol} logo={q?.logo} />
                      <div className="min-w-0">
                        <p className="font-semibold text-fg group-hover:text-cyan">{w.symbol}</p>
                        <p className="truncate text-xs text-mist-500">{q?.name && q.name !== w.symbol ? q.name : w.name || "US stock"}</p>
                      </div>
                    </Link>
                    <button
                      onClick={(e) => onRemove(w.symbol, e.currentTarget.closest(".watch-card"))}
                      disabled={removing === w.symbol}
                      className="rounded-lg p-2 text-mist-500 opacity-100 transition-all hover:bg-down/10 hover:text-down sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100"
                      aria-label={`Remove ${w.symbol}`}
                    >
                      {removing === w.symbol ? <Spinner className="h-4 w-4" /> : <Icon name="trash" className="h-4 w-4" />}
                    </button>
                  </div>
                  <div className="relative mt-5 flex items-end justify-between">
                    <div>
                      {quotes.loading ? <Skeleton className="h-7 w-28" /> : <p className="num text-2xl font-semibold text-fg">{formatUSD(q?.price)}</p>}
                      <p className={`num mt-0.5 text-sm ${trendClass(q?.change)}`}>{quotes.loading ? "" : formatSigned(q?.change)}</p>
                    </div>
                    {!quotes.loading && <ChangeBadge value={q?.changePercent} />}
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
