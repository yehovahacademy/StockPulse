import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useAuth } from "../../context/AuthContext";
import { useAsync } from "../../hooks/useAsync";
import { useTypewriter } from "../../hooks/useTypewriter";
import { getDashboard } from "../../services/dashboardService";
import { getHistory, RANGES } from "../../services/stockService";
import { firstName, formatUSD, formatPct, formatSigned, greeting, trendClass } from "../../utils/format";
import StatCard from "../../components/ui/StatCard";
import RangeTabs from "../../components/ui/RangeTabs";
import AllocationDonut, { SLICE_COLORS } from "../../components/charts/AllocationDonut";
import PriceChart from "../../components/charts/PriceChart";
import Sparkline from "../../components/charts/Sparkline";
import PnlBars from "../../components/charts/PnlBars";
import NewsList from "../../components/NewsList";
import { getNews } from "../../services/newsService";
import { ChangeBadge, SymbolAvatar } from "../../components/ui/StockBits";
import { EmptyState, ErrorState, Skeleton, SkeletonRows, Spinner } from "../../components/ui/States";
import Icon from "../../components/ui/Icon";

const STRIP_LIMIT = 8;

function PanelHeader({ title, to, children }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
      <h2 className="font-display text-lg font-semibold text-fg">{title}</h2>
      {children}
      {to && (
        <Link to={to} className="flex items-center gap-1 text-sm text-mist-400 hover:text-fg">
          View all <Icon name="arrowRight" className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}

/** "My portfolio" strip — one card per stock with a 1-month sparkline. */
function PortfolioStrip({ items, sparks, sparksLoading, selected, onSelect }) {
  const scroller = useRef(null);
  const scrollBy = (dir) => scroller.current?.scrollBy({ left: dir * 280, behavior: "smooth" });

  return (
    <div className="dash-panel card relative p-2">
      <div ref={scroller} className="no-scrollbar flex snap-x gap-2 overflow-x-auto scroll-smooth">
        {items.map((it) => {
          const active = selected === it.symbol;
          return (
            <button
              key={it.symbol}
              onClick={() => onSelect(it.symbol)}
              className={`strip-card group min-w-[260px] max-w-[380px] flex-1 snap-start rounded-2xl border p-4 text-left transition-all duration-300 ${
                active ? "border-violet/40 bg-gradient-to-br from-violet/10 to-cyan/5 shadow-lg shadow-violet/10" : "border-transparent hover:border-line hover:bg-fg/[0.03]"
              }`}
              aria-pressed={active}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <SymbolAvatar symbol={it.symbol} size="h-8 w-8" logo={it.logo} />
                  <span className="truncate font-semibold text-fg">{it.symbol}</span>
                </div>
                {sparksLoading && !sparks[it.symbol] ? <Skeleton className="h-8 w-[72px] shrink-0" /> : <Sparkline values={sparks[it.symbol] ?? []} width={72} height={32} className="shrink-0" />}
              </div>
              <dl className="mt-4 space-y-1.5 text-sm">
                <div className="flex justify-between gap-2">
                  <dt className="text-mist-500">{it.holding ? "Value" : "Price"}</dt>
                  <dd className="num font-medium text-fg">{formatUSD(it.holding ? it.value : it.price)}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-mist-500">{it.holding ? "Total return" : "Today"}</dt>
                  <dd className={`num font-medium ${trendClass(it.holding ? it.pnlPct : it.changePct)}`}>
                    {formatPct(it.holding ? it.pnlPct : it.changePct)} {(it.holding ? it.pnlPct : it.changePct) > 0 ? "↑" : (it.holding ? it.pnlPct : it.changePct) < 0 ? "↓" : ""}
                  </dd>
                </div>
              </dl>
            </button>
          );
        })}
      </div>
      {items.length > 3 && (
        <>
          <button onClick={() => scrollBy(-1)} className="absolute top-1/2 -left-3 hidden h-8 w-8 -translate-y-1/2 place-items-center rounded-full border border-line bg-ink-900 text-mist-400 shadow-lg hover:text-fg md:grid" aria-label="Scroll left">
            <Icon name="chevronLeft" className="h-4 w-4" strokeWidth={2.2} />
          </button>
          <button onClick={() => scrollBy(1)} className="absolute top-1/2 -right-3 hidden h-8 w-8 -translate-y-1/2 place-items-center rounded-full border border-line bg-ink-900 text-mist-400 shadow-lg hover:text-fg md:grid" aria-label="Scroll right">
            <Icon name="chevronRight" className="h-4 w-4" strokeWidth={2.2} />
          </button>
        </>
      )}
    </div>
  );
}

/** Headlines: market-wide, or for the stock picked above. */
function NewsPanel({ symbol }) {
  const [tab, setTab] = useState("market");
  const forSymbol = tab === "stock" && symbol;
  const news = useAsync(() => getNews({ symbol: forSymbol ? symbol : undefined, limit: 6 }), [forSymbol ? symbol : "market"], { initial: [] });
  const tabs = [{ key: "market", label: "Market" }, ...(symbol ? [{ key: "stock", label: symbol }] : [])];

  return (
    <div className="dash-panel card overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
        <h2 className="font-display text-lg font-semibold text-fg">Latest news</h2>
        <div className="flex rounded-xl border border-line bg-ink-900 p-1">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`rounded-lg px-3 py-1 text-xs font-medium transition-colors ${tab === t.key ? "bg-gradient-to-r from-violet/40 to-cyan/30 text-fg" : "text-mist-400 hover:text-fg"}`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>
      <NewsList items={news.data ?? []} loading={news.loading} error={news.error} onRetry={news.reload} rows={6} emptyText={forSymbol ? `No ${symbol} headlines in the last week.` : "No market headlines right now."} />
    </div>
  );
}

/** Big interactive price chart for the selected stock. */
function FeaturedChart({ symbol, quote }) {
  const [range, setRange] = useState("1M");
  const history = useAsync(() => getHistory(symbol, range), [symbol, range]);
  const candles = history.data ?? [];
  const first = candles[0]?.close;
  const last = candles.at(-1)?.close;
  const rangePct = first && last ? ((last - first) / first) * 100 : null;
  const price = quote?.price ?? last ?? null;

  return (
    <div className="dash-panel card overflow-hidden">
      <div className="flex flex-wrap items-start justify-between gap-4 px-5 pt-5">
        <Link to={`/stocks/${symbol}`} className="group flex items-center gap-3">
          <SymbolAvatar symbol={symbol} size="h-11 w-11" logo={quote?.logo} />
          <div>
            <p className="font-display text-xl font-semibold text-fg group-hover:text-cyan">{quote?.name && quote.name !== symbol ? quote.name : symbol}</p>
            <p className="text-xs tracking-wider text-mist-500 uppercase">{symbol}{quote?.exchange ? ` · ${quote.exchange}` : ""}</p>
          </div>
        </Link>
        <div className="text-right">
          <div className="flex items-center justify-end gap-2">
            <ChangeBadge value={quote?.changePercent} />
            <p className="num text-2xl font-semibold text-fg">{formatUSD(price)}</p>
          </div>
          <p className="mt-1 text-xs text-mist-500">
            {rangePct !== null ? (
              <>
                <span className={`num ${trendClass(rangePct)}`}>{formatPct(rangePct)}</span> over {RANGES.find((r) => r.key === range)?.label}
              </>
            ) : (
              "Today's change"
            )}
          </p>
        </div>
      </div>
      <div className="mx-5 mt-4 flex items-center justify-between gap-3 border-t border-line pt-4">
        <RangeTabs value={range} onChange={setRange} size="sm" />
        {history.loading && <Spinner className="h-4 w-4 text-mist-500" />}
      </div>
      <div className="px-3 pt-2 pb-4 sm:px-5">
        {history.error ? (
          <ErrorState message={history.error} onRetry={history.reload} compact />
        ) : history.loading && !candles.length ? (
          <Skeleton className="h-[300px] w-full !rounded-2xl" />
        ) : candles.length ? (
          <PriceChart candles={candles} height={300} />
        ) : (
          <EmptyState icon="stocks" title="No price history" message={`The market data provider returned no candles for ${symbol}.`} />
        )}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const ref = useRef(null);
  const { text: hello } = useTypewriter([`${greeting()}, ${firstName(user)}.`], { loop: false, typeSpeed: 55 });

  // One request: the server loads holdings + watchlist, prices them once and does the maths
  const dash = useAsync(() => getDashboard(), [user.id]);
  const d = dash.data;

  // Adapt the response to the shapes the panels below already use
  const port = { data: d?.holdings, loading: dash.loading, error: dash.error, reload: dash.reload };
  const watch = { data: d?.watchlist, loading: dash.loading, error: dash.error, reload: dash.reload };
  const quoteMap = useMemo(() => {
    const map = {};
    for (const w of d?.watchlist ?? []) map[w.symbol] = { price: w.price, change: w.change, changePercent: w.changePercent, name: w.name, logo: w.logo, exchange: w.exchange };
    for (const h of d?.holdings ?? []) map[h.symbol] = { ...map[h.symbol], price: h.price, changePercent: h.dayChangePct, name: h.name, logo: h.logo ?? map[h.symbol]?.logo };
    return map;
  }, [d]);
  const quotes = { data: quoteMap, loading: dash.loading, error: d?.pricesError ?? null, reload: dash.reload };
  const rows = useMemo(
    () => (d?.holdings ?? []).map((h) => ({ ...h, avgPrice: Number(h.averageBuyPrice), ltp: h.price })),
    [d]
  );
  const summary = d?.summary;
  const totals = {
    invested: summary?.invested ?? 0,
    value: summary?.currentValue ?? null,
    pnl: summary?.pnl ?? null,
    pnlPct: summary?.pnlPct ?? null,
    count: summary?.holdingsCount ?? 0,
    missingQuotes: summary?.missingPrices?.length ?? 0,
  };
  const movers = useMemo(
    () =>
      (watch.data ?? [])
        .map((w) => ({ ...w, quote: quotes.data?.[w.symbol] }))
        .sort((a, b) => Math.abs(b.quote?.changePercent ?? 0) - Math.abs(a.quote?.changePercent ?? 0))
        .slice(0, 6),
    [watch.data, quotes.data]
  );
  const slices = rows
    .map((r) => ({ label: r.symbol, value: r.value ?? r.invested }))
    .filter((s) => s.value > 0)
    .sort((a, b) => b.value - a.value);

  // Strip: holdings first; if there are none, show watchlist stocks instead
  const stripItems = useMemo(() => {
    const list = rows.length
      ? rows.map((r) => ({ symbol: r.symbol, holding: true, value: r.value, pnlPct: r.pnlPct, logo: quotes.data?.[r.symbol]?.logo }))
      : (watch.data ?? []).map((w) => ({ symbol: w.symbol, holding: false, logo: quotes.data?.[w.symbol]?.logo, price: quotes.data?.[w.symbol]?.price ?? null, changePct: quotes.data?.[w.symbol]?.changePercent ?? null }));
    return list.slice(0, STRIP_LIMIT);
  }, [rows, watch.data, quotes.data]);

  const stripSymbols = stripItems.map((s) => s.symbol).join(",");
  // Wait for live prices first: on the free data plan those matter more than the mini charts
  const pricesSettled = !quotes.loading;
  const sparks = useAsync(
    async () => {
      const list = stripSymbols && pricesSettled ? stripSymbols.split(",") : [];
      const results = await Promise.allSettled(list.map((s) => getHistory(s, "1M")));
      return Object.fromEntries(list.map((s, i) => [s, results[i].status === "fulfilled" ? results[i].value.map((c) => c.close) : []]));
    },
    [stripSymbols, pricesSettled],
    { initial: {} }
  );

  // Free market-data plan = 8 stocks per minute, so some sparklines may miss the first load.
  // Try the missing ones again a minute later (the server caches the ones it already has).
  const sparkRetries = useRef(0);
  useEffect(() => {
    if (sparks.loading || !stripSymbols || sparkRetries.current >= 2) return;
    const missing = Object.values(sparks.data ?? {}).some((v) => !v.length);
    if (!missing) return;
    const t = setTimeout(() => {
      sparkRetries.current += 1;
      sparks.reload();
    }, 61_000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sparks.loading, sparks.data, stripSymbols]);

  const [selected, setSelected] = useState(null);
  useEffect(() => {
    if (!selected && stripItems.length) setSelected(stripItems[0].symbol);
  }, [selected, stripItems]);

  const portLoading = dash.loading;
  const nothingYet = !port.loading && !watch.loading && !stripItems.length;

  useGSAP(
    () => {
      gsap.from(".stat-card", { y: 30, opacity: 0, duration: 0.8, stagger: 0.08, ease: "power3.out", delay: 0.1 });
      gsap.from(".dash-panel", { y: 40, opacity: 0, duration: 0.9, stagger: 0.1, ease: "power3.out", delay: 0.3 });
    },
    { scope: ref }
  );

  // Strip cards arrive after data loads — animate them in then
  useGSAP(
    () => {
      if (stripItems.length) gsap.fromTo(".strip-card", { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.05, ease: "power3.out", clearProps: "transform,opacity" });
    },
    { scope: ref, dependencies: [stripItems.length] }
  );

  return (
    <div ref={ref}>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.22em] text-cyan uppercase">Dashboard</p>
          <h1 className="mt-1.5 min-h-[2.75rem] font-display text-3xl font-bold tracking-tight text-fg sm:text-4xl">
            {hello}
            <span className="ml-1 inline-block h-7 w-[3px] translate-y-1 animate-blink rounded-full bg-cyan" />
          </h1>
          <p className="mt-2 text-mist-400">Here's how your stocks are doing today.</p>
        </div>
        <p className="rounded-xl border border-line bg-ink-900 px-3.5 py-2 text-sm text-mist-400">
          {new Date().toLocaleDateString("en-US", { weekday: "long", day: "numeric", month: "long" })}
        </p>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Current value"
          icon="portfolio"
          accent="violet"
          loading={portLoading}
          value={port.error ? null : totals.value}
          format={(v) => formatUSD(v)}
          sub={
            totals.missingQuotes > 0 && !portLoading ? (
              <span className="text-amber">Prices missing for {totals.missingQuotes} stock{totals.missingQuotes > 1 ? "s" : ""}</span>
            ) : (
              summary?.dayChange !== null && summary?.dayChange !== undefined ? (
                <span className="text-mist-500">
                  <span className={`num font-medium ${trendClass(summary.dayChange)}`}>
                    {formatSigned(summary.dayChange)} ({formatPct(summary.dayChangePct)})
                  </span>{" "}
                  today
                </span>
              ) : (
                <span className="text-mist-500">{totals.count} holding{totals.count === 1 ? "" : "s"}</span>
              )
            )
          }
        />
        <StatCard label="Invested" icon="bolt" accent="cyan" loading={port.loading} value={port.error ? null : totals.invested} format={(v) => formatUSD(v)} sub={<span className="text-mist-500">Total cost of holdings</span>} />
        <StatCard
          label="Total P&L"
          icon="stocks"
          accent={totals.pnl < 0 ? "down" : "up"}
          loading={portLoading}
          value={port.error ? null : totals.pnl}
          format={(v) => formatSigned(v)}
          sub={<span className={`num font-medium ${trendClass(totals.pnlPct)}`}>{formatPct(totals.pnlPct)}</span>}
        />
        <StatCard label="Watchlist" icon="watchlist" accent="amber" loading={watch.loading} value={watch.error ? null : (watch.data?.length ?? 0)} format={(v) => Math.round(v)} sub={<span className="text-mist-500">Stocks you're following</span>} />
      </section>

      {/* My portfolio strip */}
      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-fg">{rows.length ? "My portfolio" : "Following"}</h2>
          <p className="text-xs text-mist-500">Pick a stock to chart it below</p>
        </div>
        {port.loading || watch.loading ? (
          <div className="card grid grid-cols-2 gap-3 p-4 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-28 !rounded-2xl" />
            ))}
          </div>
        ) : nothingYet ? (
          <div className="dash-panel card">
            <EmptyState icon="stocks" title="Nothing to chart yet" message="Add a holding or follow a stock and its charts appear here." action={<Link to="/stocks" className="btn btn-primary !py-2 text-sm">Browse stocks</Link>} />
          </div>
        ) : (
          <PortfolioStrip items={stripItems} sparks={sparks.data ?? {}} sparksLoading={sparks.loading} selected={selected} onSelect={setSelected} />
        )}
      </section>

      {/* Featured chart + watchlist */}
      <section className="mt-6 grid gap-6 xl:grid-cols-[1.75fr_1fr]">
        {selected ? (
          <FeaturedChart key={selected} symbol={selected} quote={quotes.data?.[selected]} />
        ) : (
          <div className="dash-panel card grid min-h-[420px] place-items-center p-8 text-center text-sm text-mist-500">
            {port.loading || watch.loading ? <Spinner className="h-6 w-6 text-violet" /> : "Your price chart shows up here once you add a stock."}
          </div>
        )}

        <div className="dash-panel card overflow-hidden">
          <PanelHeader title="My watchlist" to="/watchlist" />
          {watch.loading ? (
            <SkeletonRows rows={5} />
          ) : watch.error ? (
            <ErrorState message={watch.error} onRetry={watch.reload} compact />
          ) : !movers.length ? (
            <EmptyState icon="watchlist" title="Your watchlist is empty" message="Follow a few stocks to see their biggest moves here." action={<Link to="/stocks" className="btn btn-primary !py-2 text-sm">Browse stocks</Link>} />
          ) : (
            <ul className="divide-y divide-line">
              {movers.map((m) => (
                <li key={m.id}>
                  <button onClick={() => setSelected(m.symbol)} className={`flex w-full items-center gap-3 px-5 py-3.5 text-left transition-colors hover:bg-fg/[0.03] ${selected === m.symbol ? "bg-fg/[0.03]" : ""}`}>
                    <SymbolAvatar symbol={m.symbol} logo={m.quote?.logo} />
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-fg">{m.symbol}</p>
                      <p className="truncate text-xs text-mist-500">{m.quote?.name || m.name || "US stock"}</p>
                    </div>
                    <div className="text-right">
                      <p className="num text-sm text-fg">{formatUSD(m.quote?.price)}</p>
                      <ChangeBadge value={m.quote?.changePercent} />
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {quotes.error && !watch.loading && movers.length > 0 && <div className="flex items-center gap-3 border-t border-line px-5 py-3 text-xs text-amber"><p>Live prices unavailable: {quotes.error}</p><button onClick={quotes.reload} disabled={quotes.loading} className="ml-auto shrink-0 rounded-lg border border-amber/30 px-2.5 py-1 text-xs font-semibold hover:bg-amber/10 disabled:opacity-50">{quotes.loading ? "Retrying…" : "Retry"}</button></div>}
        </div>
      </section>

      {/* Allocation + P&L */}
      <section className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="dash-panel card overflow-hidden">
          <PanelHeader title="Allocation" to="/portfolio" />
          {port.loading ? (
            <SkeletonRows rows={4} />
          ) : port.error ? (
            <ErrorState message={port.error} onRetry={port.reload} compact />
          ) : !rows.length ? (
            <EmptyState icon="portfolio" title="No holdings yet" message="Add the stocks you own to see value and P&L here." action={<Link to="/portfolio" className="btn btn-primary !py-2 text-sm">Add a holding</Link>} />
          ) : (
            <div className="grid gap-6 p-5 sm:grid-cols-[190px_1fr] sm:items-center">
              <AllocationDonut slices={slices} size={190} />
              <ul className="space-y-2.5">
                {slices.slice(0, 6).map((s, i) => {
                  const total = slices.reduce((a, x) => a + x.value, 0);
                  const pct = total ? (s.value / total) * 100 : 0;
                  return (
                    <li key={s.label}>
                      <div className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-2 font-medium text-fg">
                          <span className="h-2.5 w-2.5 rounded-full" style={{ background: SLICE_COLORS[i % SLICE_COLORS.length] }} />
                          {s.label}
                        </span>
                        <span className="num text-mist-400">{pct.toFixed(1)}%</span>
                      </div>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-ink-700">
                        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: SLICE_COLORS[i % SLICE_COLORS.length] }} />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>

        <div className="dash-panel card overflow-hidden">
          <PanelHeader title="Profit & loss by stock">
            <span className="ml-auto flex items-center gap-3 text-xs text-mist-500">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-up" />Gain</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-down" />Loss</span>
            </span>
          </PanelHeader>
          {portLoading ? (
            <SkeletonRows rows={4} />
          ) : port.error ? (
            <ErrorState message={port.error} onRetry={port.reload} compact />
          ) : !rows.length ? (
            <EmptyState icon="stocks" title="No P&L yet" message="Once you add holdings, see which stocks are pulling their weight." />
          ) : (
            <PnlBars rows={rows} />
          )}
        </div>
      </section>

      {/* News */}
      <section className="mt-6">
        <NewsPanel symbol={selected} />
      </section>
    </div>
  );
}
