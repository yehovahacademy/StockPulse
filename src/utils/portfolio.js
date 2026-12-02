/**
 * Combine holdings with live quotes.
 * When a quote is missing, value/P&L stay null (shown as "—") rather than guessing.
 */
export function computePortfolio(holdings = [], quotes = {}) {
  const rows = holdings.map((h) => {
    const q = quotes[h.symbol];
    const ltp = q?.price ?? null;
    const invested = h.quantity * h.avgPrice;
    const value = ltp !== null ? h.quantity * ltp : null;
    const pnl = value !== null ? value - invested : null;
    return {
      ...h,
      name: h.name || q?.name || h.symbol,
      ltp,
      dayChangePct: q?.changePercent ?? null,
      invested,
      value,
      pnl,
      pnlPct: pnl !== null && invested ? (pnl / invested) * 100 : null,
    };
  });

  const invested = rows.reduce((s, r) => s + r.invested, 0);
  const priced = rows.filter((r) => r.value !== null);
  const allPriced = rows.length > 0 && priced.length === rows.length;
  const value = allPriced ? priced.reduce((s, r) => s + r.value, 0) : null;
  const pnl = value !== null ? value - invested : null;

  return {
    rows,
    totals: {
      invested,
      value,
      pnl,
      pnlPct: pnl !== null && invested ? (pnl / invested) * 100 : null,
      count: rows.length,
      missingQuotes: rows.length - priced.length,
    },
  };
}
