import api from "./api";

// GET /api/dashboard (login required) → everything the dashboard shows, priced on the server:
// { summary, holdings, allocation, watchlist, movers, pricesError, generatedAt }
export async function getDashboard() {
  const { data } = await api.get("/dashboard");
  return data;
}
