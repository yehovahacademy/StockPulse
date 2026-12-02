import api from "./api";

// GET /api/news               → market news
// GET /api/news?symbol=AAPL   → that company's news from the last week
// Each item: { id, headline, summary, source, url, image, publishedAt, related }

export async function getNews({ symbol, limit = 12 } = {}) {
  const { data } = await api.get("/news", { params: { symbol: symbol || undefined, limit } });
  return Array.isArray(data) ? data : [];
}
