import { useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useAsync } from "../../hooks/useAsync";
import { useCountUp } from "../../hooks/useCountUp";
import { useWatchlistSymbols } from "../../hooks/useWatchlistSymbols";
import { RANGES, getHistory, getInsights, getQuote } from "../../services/stockService";
import { getNews } from "../../services/newsService";
import { formatUSD, formatNum, formatPct, formatSigned, trendClass } from "../../utils/format";
import PriceChart from "../../components/charts/PriceChart";
import AddHoldingModal from "../../components/AddHoldingModal";
import StarButton from "../../components/ui/StarButton";
import { ChangeBadge, SymbolAvatar } from "../../components/ui/StockBits";
import { EmptyState, ErrorState, Skeleton, Spinner } from "../../components/ui/States";
import Icon from "../../components/ui/Icon";
import RangeTabs from "../../components/ui/RangeTabs";
import AnalystRatings from "../../components/charts/AnalystRatings";
import NewsList, { needsFinnhubKey } from "../../components/NewsList";

const HOUR_LABEL = { bmo: "Before market open", amc: "After market close", dmh: "During market hours" };
const compactUSD = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 2 });
// "https://www.apple.com/" → "apple.com"
const prettyUrl = (url) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

function InsightCard({ title, children }) {
  return (
    <div className="card p-5">
      <h2 className="mb-4 font-display text-lg font-semibold text-fg">{title}</h2>
      {children}
    </div>
  );
}

function Fact({ label, children }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2.5 text-sm">
      <dt className="text-mist-500">{label}</dt>
      <dd className="truncate text-right font-medium text-fg">{children}</dd>
    </div>
  );
}

function NextEarnings({ e }) {
  const date = new Date(`${e.date}T00:00:00`);
  const days = Math.round((date - new Date(new Date().toDateString())) / 86400000);
  return (
    <div>
      <div className="flex items-center gap-4">
        <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl border border-violet/30 bg-gradient-to-br from-violet/15 to-cyan/5 text-center">
          <span className="text-[11px] font-semibold tracking-wider text-violet uppercase">{date.toLocaleDateString("en-US", { month: "short" })}</span>
          <span className="-mt-2 font-display text-2xl font-bold text-fg">{date.getDate()}</span>
        </div>
        <div>
          <p className="font-semibold text-fg">{days === 0 ? "Today" : days === 1 ? "Tomorrow" : `In ${days} days`}</p>
          <p className="text-sm text-mist-500">{HOUR_LABEL[e.hour] ?? date.toLocaleDateString("en-US", { weekday: "long" })}</p>
          {e.quarter && e.year && <p className="text-xs text-mist-500">Q{e.quarter} {e.year} results</p>}
        </div>
      </div>
      <dl className="mt-4 divide-y divide-line border-t border-line">
        <Fact label="EPS estimate">{e.epsEstimate !== null ? `$${e.epsEstimate.toFixed(2)}` : "—"}</Fact>
        <Fact label="Revenue estimate">{e.revenueEstimate !== null ? compactUSD.format(e.revenueEstimate) : "—"}</Fact>
      </dl>
    </div>
  );
}

function Stat({ label, value, className = "" }) {
  return (
    <div className="detail-stat rounded-2xl border border-line bg-ink-900/60 px-4 py-3.5">
      <p className="text-xs text-mist-500">{label}</p>
      <p className={`num mt-1 font-semibold text-fg ${className}`}>{value}</p>
    </div>
  );
}

export default function StockDetail() {
  const { symbol: raw } = useParams();
  const symbol = raw.toUpperCase();
  const ref = useRef(null);
  const [range, setRange] = useState("3M");
  const [addOpen, setAddOpen] = useState(false);
  const watch = useWatchlistSymbols();

  const quote = useAsync(() => getQuote(symbol), [symbol]);
  const insights = useAsync(() => getInsights(symbol), [symbol]);
  const news = useAsync(() => getNews({ symbol, limit: 6 }), [symbol], { initial: [] });
  const profile = insights.data?.profile;
  const history = useAsync(() => getHistory(symbol, range), [symbol, range]);
  const candles = history.data ?? [];

  // If the quote endpoint has no price, fall back to the last close from history
  const lastClose = candles.at(-1)?.close ?? null;
  const price = quote.data?.price ?? lastClose;
  const animatedPrice = useCountUp(price, { duration: 1.2 });

  const rangeStats = useMemo(() => {
    if (candles.length < 2) return null;
    const closes = candles.map((c) => c.close);
    const first = closes[0];
    const last = closes.at(-1);
    return { high: Math.max(...closes), low: Math.min(...closes), change: last - first, changePct: ((last - first) / first) * 100 };
  }, [candles]);

  useGSAP(
    () => {
      gsap.from(".detail-head > *", { y: 20, opacity: 0, stagger: 0.08, duration: 0.7, ease: "power3.out" });
      gsap.from(".detail-chart", { y: 30, opacity: 0, duration: 0.9, delay: 0.15, ease: "power3.out" });
    },
    { scope: ref, dependencies: [symbol] }
  );
  useGSAP(
    () => {
      if (rangeStats) gsap.from(".detail-stat", { y: 16, opacity: 0, stagger: 0.05, duration: 0.5, ease: "power2.out" });
    },
    { scope: ref, dependencies: [Boolean(rangeStats)] }
  );

  const notFound = !quote.loading && !history.loading && !quote.data && !candles.length && !quote.error && !history.error;

  return (
    <div ref={ref}>
      <Link to="/stocks" className="mb-6 inline-flex items-center gap-1.5 text-sm text-mist-400 hover:text-fg">
        <Icon name="arrowLeft" className="h-4 w-4" /> All stocks
      </Link>

      <div className="detail-head flex flex-wrap items-start justify-between gap-6">
        <div className="flex items-center gap-4">
          <SymbolAvatar symbol={symbol} size="h-14 w-14" logo={quote.data?.logo ?? profile?.logo} />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-3xl font-bold tracking-tight text-fg">{symbol}</h1>
              <span className="rounded-md border border-line px-1.5 py-0.5 text-[11px] text-mist-400">{quote.data?.exchange ?? "US"}</span>
            </div>
            {quote.loading ? (
              <Skeleton className="mt-1 h-4 w-40" />
            ) : (
              (profile?.name ?? quote.data?.name) &&
              (profile?.name ?? quote.data?.name) !== symbol && <p className="text-mist-400">{profile?.name ?? quote.data?.name}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <StarButton active={watch.symbols.has(symbol)} busy={watch.pending.has(symbol)} onClick={() => watch.toggle(symbol)} className="border border-line !p-2.5" />
          <button onClick={() => setAddOpen(true)} className="btn btn-primary">
            <Icon name="plus" className="h-4 w-4" /> Add to portfolio
          </button>
        </div>
      </div>

      <div className="detail-head mt-6 flex flex-wrap items-end gap-x-4 gap-y-2">
        {quote.loading && history.loading ? (
          <Skeleton className="h-10 w-48" />
        ) : (
          <p className="num text-4xl font-semibold tracking-tight text-fg sm:text-5xl">{animatedPrice === null ? "—" : formatUSD(animatedPrice)}</p>
        )}
        {quote.data?.changePercent !== null && quote.data?.changePercent !== undefined && (
          <div className="mb-1.5 flex items-center gap-2">
            <span className={`num text-sm ${trendClass(quote.data.change)}`}>{formatSigned(quote.data.change)}</span>
            <ChangeBadge value={quote.data.changePercent} />
            <span className="text-xs text-mist-500">today</span>
          </div>
        )}
        {quote.error && lastClose !== null && <p className="mb-1.5 text-xs text-amber">Live quote unavailable — showing last close.</p>}
        {quote.error && lastClose === null && !history.loading && <p className="mb-1.5 text-xs text-amber">Price unavailable right now.</p>}
      </div>

      <section className="detail-chart card mt-6 p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-fg">Price history</h2>
            {rangeStats && (
              <p className="text-sm text-mist-400">
                <span className={`num ${trendClass(rangeStats.change)}`}>{formatPct(rangeStats.changePct)}</span> over {RANGES.find((r) => r.key === range).label}
              </p>
            )}
          </div>
          <div className="flex items-center gap-3">
            {history.loading && candles.length > 0 && <Spinner className="h-4 w-4 text-mist-400" />}
            <RangeTabs value={range} onChange={setRange} />
          </div>
        </div>

        {history.loading && !candles.length ? (
          <div className="flex h-[300px] items-end gap-1.5 px-2 pb-6">
            {Array.from({ length: 40 }).map((_, i) => (
              <div key={i} className="skeleton flex-1" style={{ height: `${30 + Math.sin(i / 3) * 20 + (i % 5) * 6}%` }} />
            ))}
          </div>
        ) : history.error ? (
          <ErrorState message={history.error} onRetry={history.reload} />
        ) : notFound ? (
          <EmptyState icon="search" title={`No data for ${symbol}`} message="Check the symbol — it should be a US ticker, like AAPL or MSFT. Indian (NSE) stocks aren't on our current data plan." />
        ) : candles.length < 2 ? (
          <EmptyState icon="stocks" title="Not enough history" message="There aren't enough data points in this range to draw a chart." />
        ) : (
          <PriceChart key={`${symbol}-${range}`} candles={candles} height={300} />
        )}
      </section>

      {(() => {
        // Only show stats the API actually returned
        const stats = [
          { label: "Open", v: quote.data?.open, f: formatUSD },
          { label: "Day high", v: quote.data?.high, f: formatUSD },
          { label: "Day low", v: quote.data?.low, f: formatUSD },
          { label: "Prev. close", v: quote.data?.prevClose, f: formatUSD },
          { label: `${range} high`, v: rangeStats?.high, f: formatUSD, c: "text-up" },
          { label: `${range} low`, v: rangeStats?.low, f: formatUSD, c: "text-down" },
          { label: "Volume", v: quote.data?.volume, f: formatNum },
        ].filter((s) => s.v !== null && s.v !== undefined);
        return stats.length ? (
          <section className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {stats.map((s) => (
              <Stat key={s.label} label={s.label} value={s.f(s.v)} className={s.c} />
            ))}
          </section>
        ) : null;
      })()}

      {/* Insights (Finnhub): analyst ratings, next earnings, company facts */}
      {needsFinnhubKey(insights.error) ? (
        <p className="mt-6 rounded-xl border border-line bg-ink-900/60 px-4 py-3 text-sm text-mist-400">
          Analyst ratings, earnings dates and company news appear here once a Finnhub API key is added on the server.
        </p>
      ) : (
        <section className="mt-6 grid gap-6 lg:grid-cols-3">
          <InsightCard title="Analyst ratings">
            {insights.loading ? (
              <Skeleton className="h-36 w-full" />
            ) : insights.error ? (
              <ErrorState message={insights.error} onRetry={insights.reload} compact />
            ) : (
              <AnalystRatings recommendations={insights.data?.recommendations ?? []} />
            )}
          </InsightCard>

          <InsightCard title="Next earnings">
            {insights.loading ? (
              <Skeleton className="h-36 w-full" />
            ) : insights.data?.nextEarnings ? (
              <NextEarnings e={insights.data.nextEarnings} />
            ) : (
              <p className="py-6 text-center text-sm text-mist-500">No earnings date announced in the next 3 months.</p>
            )}
          </InsightCard>

          <InsightCard title="About">
            {insights.loading ? (
              <Skeleton className="h-36 w-full" />
            ) : profile ? (
              <dl className="divide-y divide-line">
                {profile.industry && <Fact label="Industry">{profile.industry}</Fact>}
                {profile.marketCap && <Fact label="Market cap">{compactUSD.format(profile.marketCap)}</Fact>}
                {profile.exchange && <Fact label="Exchange">{profile.exchange}</Fact>}
                {profile.ipo && <Fact label="Listed since">{new Date(`${profile.ipo}T00:00:00`).getFullYear()}</Fact>}
                {profile.country && <Fact label="Country">{profile.country}</Fact>}
                {profile.website && (
                  <Fact label="Website">
                    <a href={profile.website} target="_blank" rel="noopener noreferrer" className="text-cyan hover:underline">
                      {prettyUrl(profile.website)}
                    </a>
                  </Fact>
                )}
              </dl>
            ) : (
              <p className="py-6 text-center text-sm text-mist-500">No company profile available.</p>
            )}
          </InsightCard>
        </section>
      )}

      {!needsFinnhubKey(news.error) && (
        <section className="card mt-6 overflow-hidden">
          <div className="border-b border-line px-5 py-4">
            <h2 className="font-display text-lg font-semibold text-fg">{symbol} in the news</h2>
            <p className="text-xs text-mist-500">Last 7 days</p>
          </div>
          <NewsList items={news.data ?? []} loading={news.loading} error={news.error} onRetry={news.reload} rows={6} emptyText={`No ${symbol} headlines in the last week.`} />
        </section>
      )}

      <AddHoldingModal open={addOpen} onClose={() => setAddOpen(false)} defaultSymbol={symbol} defaultPrice={price ? Number(price.toFixed(2)) : null} />
    </div>
  );
}
