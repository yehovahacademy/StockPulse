// The market-data provider's field names aren't settled yet, so every
// stock/quote/candle coming from the backend goes through these helpers.
// Pages only ever see the normalized shape.

const pick = (obj, keys) => {
  for (const k of keys) {
    const v = k.split(".").reduce((o, part) => (o == null ? undefined : o[part]), obj);
    if (v !== undefined && v !== null && v !== "") return v;
  }
  return undefined;
};

const toNum = (v) => {
  if (v === undefined || v === null || v === "") return null;
  const n = typeof v === "number" ? v : Number(String(v).replace(/,/g, ""));
  return Number.isFinite(n) ? n : null;
};

/** → { symbol, name, exchange, price, change, changePercent, open, high, low, prevClose, volume } */
export function normalizeQuote(raw = {}) {
  const symbol = String(
    pick(raw, ["symbol", "ticker", "tradingSymbol", "code", "stock.symbol"]) ?? ""
  ).toUpperCase();
  const price = toNum(pick(raw, ["price", "ltp", "lastPrice", "last_price", "close", "currentPrice", "regularMarketPrice"]));
  const prevClose = toNum(pick(raw, ["prevClose", "previousClose", "previous_close", "prev_close"]));
  let change = toNum(pick(raw, ["change", "netChange", "net_change", "priceChange"]));
  let changePercent = toNum(
    pick(raw, ["changePercent", "change_percent", "pChange", "percentChange", "changesPercentage", "regularMarketChangePercent"])
  );
  if (change === null && price !== null && prevClose) change = price - prevClose;
  if (changePercent === null && change !== null && prevClose) changePercent = (change / prevClose) * 100;

  return {
    symbol,
    name: pick(raw, ["name", "companyName", "company_name", "longName", "shortName", "stock.name"]) ?? symbol,
    exchange: pick(raw, ["exchange", "stock.exchange"]) ?? null,
    price,
    change,
    changePercent,
    open: toNum(pick(raw, ["open", "dayOpen"])),
    high: toNum(pick(raw, ["high", "dayHigh"])),
    low: toNum(pick(raw, ["low", "dayLow"])),
    prevClose,
    volume: toNum(pick(raw, ["volume", "totalTradedVolume"])),
    logo: pick(raw, ["logo", "logoUrl", "image"]) ?? null,
  };
}

/** → { date: Date, close, open, high, low, volume } sorted oldest→newest */
export function normalizeCandles(list = []) {
  return list
    .map((c) => {
      const t = pick(c, ["date", "timestamp", "time", "datetime", "t"]);
      const date = typeof t === "number" ? new Date(t < 1e12 ? t * 1000 : t) : new Date(t);
      return {
        date,
        close: toNum(pick(c, ["close", "c", "price", "adjClose", "ltp"])),
        open: toNum(pick(c, ["open", "o"])),
        high: toNum(pick(c, ["high", "h"])),
        low: toNum(pick(c, ["low", "l"])),
        volume: toNum(pick(c, ["volume", "v"])),
      };
    })
    .filter((c) => c.close !== null && !Number.isNaN(c.date.getTime()))
    .sort((a, b) => a.date - b.date);
}

/** Watchlist row → { id, symbol, name, addedAt } (symbol may be top-level or under .stock) */
export function normalizeWatchItem(raw = {}) {
  return {
    id: raw.id ?? raw.symbol ?? raw.stock?.symbol,
    symbol: String(pick(raw, ["symbol", "stock.symbol"]) ?? "").toUpperCase(),
    name: pick(raw, ["stock.name", "name"]),
    addedAt: raw.createdAt ? new Date(raw.createdAt) : null,
  };
}

/** Portfolio row → { id, symbol, name, quantity, avgPrice } (Prisma Decimal arrives as a string) */
export function normalizeHolding(raw = {}) {
  return {
    id: raw.id ?? raw.symbol ?? raw.stock?.symbol,
    symbol: String(pick(raw, ["symbol", "stock.symbol"]) ?? "").toUpperCase(),
    name: pick(raw, ["stock.name", "name"]),
    quantity: toNum(pick(raw, ["quantity", "qty"])) ?? 0,
    avgPrice: toNum(pick(raw, ["averageBuyPrice", "averagePrice", "avgPrice", "buyPrice"])) ?? 0,
  };
}
