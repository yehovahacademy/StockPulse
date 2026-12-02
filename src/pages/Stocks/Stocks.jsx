import { useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useAsync } from "../../hooks/useAsync";
import { useWatchlistSymbols } from "../../hooks/useWatchlistSymbols";
import { getStocks } from "../../services/stockService";
import { formatUSD, formatSigned, trendClass } from "../../utils/format";
import PageHeader from "../../components/ui/PageHeader";
import { ChangeBadge, SymbolAvatar } from "../../components/ui/StockBits";
import StarButton from "../../components/ui/StarButton";
import { EmptyState, ErrorState, SkeletonRows } from "../../components/ui/States";
import Icon from "../../components/ui/Icon";

const SORTS = [
  { key: "symbol", label: "A–Z" },
  { key: "gainers", label: "Top gainers" },
  { key: "losers", label: "Top losers" },
];

export default function Stocks() {
  const ref = useRef(null);
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const [sort, setSort] = useState("symbol");
  const { data, error, loading, reload } = useAsync(getStocks, []);
  const watch = useWatchlistSymbols();

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    const filtered = (data ?? []).filter((s) => !term || s.symbol.toLowerCase().includes(term) || String(s.name).toLowerCase().includes(term));
    const by = {
      symbol: (a, b) => a.symbol.localeCompare(b.symbol),
      gainers: (a, b) => (b.changePercent ?? -Infinity) - (a.changePercent ?? -Infinity),
      losers: (a, b) => (a.changePercent ?? Infinity) - (b.changePercent ?? Infinity),
    }[sort];
    return [...filtered].sort(by);
  }, [data, q, sort]);

  useGSAP(
    () => {
      if (!list.length) return;
      gsap.from(".stock-row", { opacity: 0, y: 16, duration: 0.5, stagger: { each: 0.03, from: "start" }, ease: "power2.out", clearProps: "all" });
    },
    { scope: ref, dependencies: [list.length > 0, sort, q] }
  );

  const setQuery = (value) => {
    const next = new URLSearchParams(params);
    value ? next.set("q", value) : next.delete("q");
    setParams(next, { replace: true });
  };

  // Searching for something that isn't in the list → offer to open it directly
  const exactSymbol = q.trim().toUpperCase();

  return (
    <div ref={ref}>
      <PageHeader eyebrow="Markets" title="Stocks" subtitle="Browse popular US stocks, check today's move and star the ones you want to follow." />

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="relative min-w-[16rem] flex-1">
          <Icon name="search" className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-mist-500" />
          <input value={q} onChange={(e) => setQuery(e.target.value)} placeholder="Filter by symbol or company" className="input pl-10" aria-label="Filter stocks" />
        </div>
        <div className="flex gap-1 rounded-xl border border-line bg-ink-900 p-1">
          {SORTS.map((s) => (
            <button
              key={s.key}
              onClick={() => setSort(s.key)}
              className={`rounded-lg px-3 py-1.5 text-sm transition-colors ${sort === s.key ? "bg-ink-700 text-fg" : "text-mist-400 hover:text-fg"}`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="hidden grid-cols-[2.2fr_1fr_1fr_1fr_56px] gap-4 border-b border-line px-5 py-3 text-xs font-semibold tracking-wider text-mist-500 uppercase md:grid">
          <span>Company</span>
          <span className="text-right">Price</span>
          <span className="text-right">Change</span>
          <span className="text-right">Day %</span>
          <span />
        </div>

        {loading ? (
          <SkeletonRows rows={8} />
        ) : error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : !list.length ? (
          <EmptyState
            icon="search"
            title={q ? `No stocks match "${q}"` : "No stocks to show"}
            message={q ? "Try another name, or open the symbol directly." : "The stock list came back empty from the server."}
            action={
              q && /^[A-Z0-9&.-]{1,20}$/.test(exactSymbol) ? (
                <button onClick={() => navigate(`/stocks/${exactSymbol}`)} className="btn btn-primary !py-2 text-sm">
                  Open {exactSymbol} <Icon name="arrowRight" className="h-4 w-4" />
                </button>
              ) : null
            }
          />
        ) : (
          <ul className="divide-y divide-line">
            {list.map((s) => (
              <li key={s.symbol} className="stock-row relative transition-colors hover:bg-fg/[0.03]">
                <Link to={`/stocks/${s.symbol}`} className="group grid grid-cols-[1fr_auto] items-center gap-4 px-5 py-3.5 md:grid-cols-[2.2fr_1fr_1fr_1fr_56px]">
                  <div className="flex min-w-0 items-center gap-3">
                    <SymbolAvatar symbol={s.symbol} logo={s.logo} />
                    <div className="min-w-0">
                      <p className="font-semibold text-fg transition-colors group-hover:text-cyan">{s.symbol}</p>
                      <p className="truncate text-sm text-mist-500">{s.name}</p>
                    </div>
                  </div>
                  <div className="text-right md:contents">
                    <p className="num text-fg md:text-right">{formatUSD(s.price)}</p>
                    <p className={`num hidden text-right text-sm md:block ${trendClass(s.change)}`}>{formatSigned(s.change)}</p>
                    <div className="md:text-right">
                      <ChangeBadge value={s.changePercent} />
                    </div>
                  </div>
                  <span className="hidden md:block" aria-hidden="true" />
                </Link>
                {/* Outside the link (a button can't live inside <a>), laid over the last column */}
                <div className="absolute top-1/2 right-5 hidden -translate-y-1/2 md:block">
                  <StarButton active={watch.symbols.has(s.symbol)} busy={watch.pending.has(s.symbol)} onClick={() => watch.toggle(s.symbol)} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
      {!loading && !error && list.length > 0 && (
        <p className="mt-3 text-right text-xs text-mist-500">
          Showing {list.length} of {data?.length ?? 0} stocks
        </p>
      )}
    </div>
  );
}
