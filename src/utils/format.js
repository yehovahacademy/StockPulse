const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 });
const usdCompact = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 2,
});
const num = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });

export const formatUSD = (v, { compact = false, compactFrom = 1e9 } = {}) =>
  v === null || v === undefined || Number.isNaN(v) ? "—" : (compact && Math.abs(v) >= compactFrom ? usdCompact : usd).format(v);

export const formatNum = (v) => (v === null || v === undefined || Number.isNaN(v) ? "—" : num.format(v));

export const formatPct = (v, { sign = true } = {}) =>
  v === null || v === undefined || Number.isNaN(v) ? "—" : `${sign && v > 0 ? "+" : ""}${v.toFixed(2)}%`;

export const formatSigned = (v) =>
  v === null || v === undefined || Number.isNaN(v) ? "—" : `${v > 0 ? "+" : v < 0 ? "−" : ""}${usd.format(Math.abs(v))}`;

export const trendClass = (v) => (v > 0 ? "text-up" : v < 0 ? "text-down" : "text-mist-400");

export const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
};

export const firstName = (user) => (user?.name || user?.email?.split("@")[0] || "there").split(" ")[0];
