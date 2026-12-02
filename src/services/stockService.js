import api, { unwrapList } from "./api";
import { normalizeCandles, normalizeQuote } from "../utils/normalize";

// GET /api/stocks                                              → list of stocks/quotes
// GET /api/stocks/symbols?symbols=AAPL,MSFT                     → quotes for those symbols
// GET /api/stocks/historical?symbol=AAPL&startDate=&endDate=    → candles (YYYY-MM-DD dates)

export async function getStocks() {
  const { data } = await api.get("/stocks");
  return unwrapList(data).map(normalizeQuote).filter((s) => s.symbol);
}

export async function getQuotes(symbols = []) {
  const unique = [...new Set(symbols.filter(Boolean).map((s) => s.toUpperCase()))];
  if (!unique.length) return {};
  const { data } = await api.get("/stocks/symbols", { params: { symbols: unique.join(",") } });
  // Accept a list, or an object keyed by symbol
  const list = Array.isArray(data) || Array.isArray(data?.data)
    ? unwrapList(data)
    : Object.entries(data?.data ?? data ?? {}).map(([symbol, q]) => ({ symbol, ...q }));
  const map = {};
  for (const q of list.map(normalizeQuote)) if (q.symbol) map[q.symbol] = q;
  return map;
}

export async function getQuote(symbol) {
  const map = await getQuotes([symbol]);
  return map[symbol.toUpperCase()] ?? null;
}

const fmtDate = (d) => d.toISOString().slice(0, 10);

export const RANGES = [
  { key: "1M", label: "1M", days: 30 },
  { key: "3M", label: "3M", days: 91 },
  { key: "6M", label: "6M", days: 182 },
  { key: "1Y", label: "1Y", days: 365 },
];

export async function getHistory(symbol, rangeKey = "3M") {
  const range = RANGES.find((r) => r.key === rangeKey) ?? RANGES[1];
  const end = new Date();
  const start = new Date(end.getTime() - range.days * 86400000);
  const { data } = await api.get("/stocks/historical", {
    params: { symbol: symbol.toUpperCase(), startDate: fmtDate(start), endDate: fmtDate(end) },
  });
  const list = unwrapList(data).length ? unwrapList(data) : unwrapList(data?.candles ?? data?.prices ?? []);
  return normalizeCandles(list);
}

// GET /api/stocks/insights?symbol=AAPL → { profile, recommendations: [...newest first], nextEarnings }
export async function getInsights(symbol) {
  const { data } = await api.get("/stocks/insights", { params: { symbol: symbol.toUpperCase() } });
  return data;
}
