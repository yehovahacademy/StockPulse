import api, { unwrapList } from "./api";
import { normalizeHolding } from "../utils/normalize";

// The API identifies the user from the JWT (sent by api.js), so no userId here.
// GET    /api/portfolio
// POST   /api/portfolio           { symbol, quantity, averagePrice }  (adds to an existing holding)
// PATCH  /api/portfolio/:symbol   { quantity?, averagePrice? }
// DELETE /api/portfolio/:symbol

export async function getPortfolio() {
  const { data } = await api.get("/portfolio");
  return unwrapList(data).map(normalizeHolding).filter((h) => h.symbol);
}

export async function addHolding({ symbol, quantity, averagePrice }) {
  const { data } = await api.post("/portfolio", {
    symbol: symbol.trim().toUpperCase(),
    quantity: Number(quantity),
    averagePrice: Number(averagePrice),
  });
  return data;
}

export async function updateHolding(symbol, changes) {
  const { data } = await api.patch(`/portfolio/${encodeURIComponent(symbol)}`, changes);
  return data;
}

export async function removeHolding(symbol) {
  const { data } = await api.delete(`/portfolio/${encodeURIComponent(symbol)}`);
  return data;
}
