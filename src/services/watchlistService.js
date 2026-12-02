import api, { unwrapList } from "./api";
import { normalizeWatchItem } from "../utils/normalize";

// The API identifies the user from the JWT (sent by api.js), so no userId here.
// GET    /api/watchlist
// POST   /api/watchlist          { symbol }
// DELETE /api/watchlist/:symbol

export async function getWatchlist() {
  const { data } = await api.get("/watchlist");
  return unwrapList(data).map(normalizeWatchItem).filter((w) => w.symbol);
}

export async function addToWatchlist(symbol) {
  const { data } = await api.post("/watchlist", { symbol: symbol.trim().toUpperCase() });
  return data;
}

export async function removeFromWatchlist(symbol) {
  // encode so symbols like M&M survive the URL
  const { data } = await api.delete(`/watchlist/${encodeURIComponent(symbol)}`);
  return data;
}
