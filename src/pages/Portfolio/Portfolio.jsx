import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { useAsync } from "../../hooks/useAsync";
import { getPortfolio, removeHolding } from "../../services/portfolioService";
import { getQuotes } from "../../services/stockService";
import { getErrorMessage } from "../../services/api";
import { computePortfolio } from "../../utils/portfolio";
import { formatUSD, formatPct, formatSigned, trendClass } from "../../utils/format";
import PageHeader from "../../components/ui/PageHeader";
import StatCard from "../../components/ui/StatCard";
import AllocationDonut, { SLICE_COLORS } from "../../components/charts/AllocationDonut";
import AddHoldingModal from "../../components/AddHoldingModal";
import { ChangeBadge, SymbolAvatar } from "../../components/ui/StockBits";
import { EmptyState, ErrorState, SkeletonRows, Spinner } from "../../components/ui/States";
import Icon from "../../components/ui/Icon";

export default function Portfolio() {
  const { user } = useAuth();
  const toast = useToast();
  const ref = useRef(null);
  const [addOpen, setAddOpen] = useState(false);
  const [removing, setRemoving] = useState(null);

  const port = useAsync(() => getPortfolio(), [user.id]);
  const symbols = useMemo(() => (port.data ?? []).map((h) => h.symbol), [port.data]);
  const quotes = useAsync(() => getQuotes(symbols), [symbols.join(",")], { initial: {} });
  const { rows, totals } = useMemo(() => computePortfolio(port.data ?? [], quotes.data ?? {}), [port.data, quotes.data]);
  const slices = rows.map((r) => ({ label: r.symbol, value: r.value ?? r.invested })).filter((s) => s.value > 0);
  const totalForWeights = slices.reduce((s, x) => s + x.value, 0);
  const loadingValues = port.loading || quotes.loading;

  useGSAP(
    () => {
      gsap.from(".stat-card", { y: 24, opacity: 0, stagger: 0.07, duration: 0.7, ease: "power3.out" });
    },
    { scope: ref }
  );
  useGSAP(
    () => {
      if (!rows.length) return;
      gsap.from(".holding-row", { opacity: 0, x: -16, stagger: 0.05, duration: 0.5, ease: "power2.out", clearProps: "all" });
      gsap.from(".weight-bar", { scaleX: 0, transformOrigin: "left", stagger: 0.05, duration: 0.9, ease: "power3.out", delay: 0.2 });
    },
    { scope: ref, dependencies: [rows.length] }
  );

  const onRemove = async (symbol) => {
    if (!window.confirm(`Remove ${symbol} from your portfolio?`)) return;
    setRemoving(symbol);
    try {
      await removeHolding(symbol);
      port.setData((d) => d.filter((h) => h.symbol !== symbol));
      toast.success(`${symbol} removed from portfolio`);
    } catch (err) {
      toast.error(getErrorMessage(err), `Couldn't remove ${symbol}`);
    } finally {
      setRemoving(null);
    }
  };

  return (
    <div ref={ref}>
      <PageHeader
        eyebrow="Holdings"
        title="Portfolio"
        subtitle="What you own, what it's worth now, and how much you're up or down."
        actions={
          <button onClick={() => setAddOpen(true)} className="btn btn-primary">
            <Icon name="plus" className="h-4 w-4" /> Add holding
          </button>
        }
      />

      <section className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Current value" icon="portfolio" accent="violet" loading={loadingValues} value={port.error ? null : totals.value} format={(v) => formatUSD(v)} />
        <StatCard label="Invested" icon="bolt" accent="cyan" loading={port.loading} value={port.error ? null : totals.invested} format={(v) => formatUSD(v)} />
        <StatCard
          label="Total P&L"
          icon="stocks"
          accent={totals.pnl < 0 ? "down" : "up"}
          loading={loadingValues}
          value={port.error ? null : totals.pnl}
          format={(v) => formatSigned(v)}
          sub={<span className={`num font-medium ${trendClass(totals.pnlPct)}`}>{formatPct(totals.pnlPct)}</span>}
        />
      </section>

      {quotes.error && rows.length > 0 && (
        <div className="mt-4 flex items-center gap-3 rounded-xl border border-amber/25 bg-amber/10 px-4 py-2.5 text-sm text-amber">
          <p>Live prices unavailable, so value and P&L can't be calculated: {quotes.error}</p>
          <button onClick={quotes.reload} disabled={quotes.loading} className="ml-auto shrink-0 rounded-lg border border-amber/30 px-2.5 py-1 text-xs font-semibold hover:bg-amber/10 disabled:opacity-50">{quotes.loading ? "Retrying…" : "Retry"}</button>
        </div>
      )}

      <section className="mt-6 grid gap-6 xl:grid-cols-[1fr_300px]">
        <div className="card overflow-hidden">
          {port.loading ? (
            <SkeletonRows rows={5} />
          ) : port.error ? (
            <ErrorState message={port.error} onRetry={port.reload} />
          ) : !rows.length ? (
            <EmptyState
              icon="portfolio"
              title="No holdings yet"
              message="Add the stocks you own — quantity and average buy price — and we'll track the rest."
              action={
                <button onClick={() => setAddOpen(true)} className="btn btn-primary !py-2 text-sm">
                  <Icon name="plus" className="h-4 w-4" /> Add your first holding
                </button>
              }
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-sm">
                <thead>
                  <tr className="border-b border-line text-left text-xs font-semibold tracking-wider text-mist-500 uppercase">
                    <th className="px-5 py-3 font-semibold">Stock</th>
                    <th className="px-3 py-3 text-right font-semibold">Qty</th>
                    <th className="px-3 py-3 text-right font-semibold">Avg. price</th>
                    <th className="px-3 py-3 text-right font-semibold">LTP</th>
                    <th className="px-3 py-3 text-right font-semibold">Value</th>
                    <th className="px-3 py-3 text-right font-semibold">P&L</th>
                    <th className="w-12 px-3 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {rows.map((r) => (
                    <tr key={r.id} className="holding-row group transition-colors hover:bg-fg/[0.03]">
                      <td className="px-5 py-3.5">
                        <Link to={`/stocks/${r.symbol}`} className="flex items-center gap-3">
                          <SymbolAvatar symbol={r.symbol} size="h-9 w-9" logo={quotes.data?.[r.symbol]?.logo} />
                          <div>
                            <p className="font-semibold text-fg group-hover:text-cyan">{r.symbol}</p>
                            <ChangeBadge value={r.dayChangePct} className="mt-0.5" />
                          </div>
                        </Link>
                      </td>
                      <td className="num px-3 py-3.5 text-right text-fg">{r.quantity}</td>
                      <td className="num px-3 py-3.5 text-right text-mist-200">{formatUSD(r.avgPrice)}</td>
                      <td className="num px-3 py-3.5 text-right text-fg">{quotes.loading ? <Spinner className="ml-auto h-3.5 w-3.5 text-mist-500" /> : formatUSD(r.ltp)}</td>
                      <td className="num px-3 py-3.5 text-right font-medium text-fg">{formatUSD(r.value)}</td>
                      <td className="px-3 py-3.5 text-right">
                        <p className={`num font-medium ${trendClass(r.pnl)}`}>{formatSigned(r.pnl)}</p>
                        <p className={`num text-xs ${trendClass(r.pnl)}`}>{formatPct(r.pnlPct)}</p>
                      </td>
                      <td className="px-3 py-3.5 text-right">
                        <button
                          onClick={() => onRemove(r.symbol)}
                          disabled={removing === r.symbol}
                          className="rounded-lg p-2 text-mist-500 transition-colors hover:bg-down/10 hover:text-down"
                          aria-label={`Remove ${r.symbol}`}
                        >
                          {removing === r.symbol ? <Spinner className="h-4 w-4" /> : <Icon name="trash" className="h-4 w-4" />}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {rows.length > 0 && (
          <aside className="card p-5">
            <h2 className="font-display text-lg font-semibold text-fg">Allocation</h2>
            <p className="mb-5 text-xs text-mist-500">{totals.value !== null ? "By current value" : "By amount invested"}</p>
            <AllocationDonut slices={slices} size={210} />
            <ul className="mt-6 space-y-3">
              {slices.map((s, i) => {
                const pct = totalForWeights ? (s.value / totalForWeights) * 100 : 0;
                return (
                  <li key={s.label}>
                    <div className="mb-1 flex justify-between text-sm">
                      <span className="flex items-center gap-2 text-fg">
                        <span className="h-2 w-2 rounded-full" style={{ background: SLICE_COLORS[i % SLICE_COLORS.length] }} />
                        {s.label}
                      </span>
                      <span className="num text-mist-400">{pct.toFixed(1)}%</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-ink-700">
                      <div className="weight-bar h-full rounded-full" style={{ width: `${pct}%`, background: SLICE_COLORS[i % SLICE_COLORS.length] }} />
                    </div>
                  </li>
                );
              })}
            </ul>
          </aside>
        )}
      </section>

      <AddHoldingModal open={addOpen} onClose={() => setAddOpen(false)} onAdded={port.reload} />
    </div>
  );
}
