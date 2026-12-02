import axios from "axios";

export const TOKEN_KEY = "stockpulse_token";
export const USER_KEY = "stockpulse_user";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  timeout: 20000,
  headers: { "Content-Type": "application/json" },
});

// Attach the JWT to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Expired/invalid token → clear session and tell the app (AuthContext listens)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || "";
    if (status === 401 && !url.includes("/auth/")) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      window.dispatchEvent(new Event("stockpulse:logout"));
    }
    return Promise.reject(error);
  }
);

/** Turn any axios error into a human-readable message. */
export function getErrorMessage(error, fallback = "Something went wrong") {
  if (error?.code === "ERR_NETWORK") {
    return "Can't reach the StockPulse API. Is the backend running on port 5000?";
  }
  if (error?.code === "ECONNABORTED") return "The server took too long to respond.";
  const status = error?.response?.status;
  const msg = error?.response?.data?.message || error?.response?.data?.error;
  if (status === 404 && !msg) return "This feature isn't available on the server yet.";
  return msg || error?.message || fallback;
}

/** Backends often wrap lists as { data: [...] } — accept both. */
export function unwrapList(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.data?.data)) return payload.data.data;
  if (Array.isArray(payload?.items)) return payload.items;
  if (Array.isArray(payload?.results)) return payload.results;
  return [];
}

export function unwrapObject(payload) {
  if (payload && typeof payload === "object" && "data" in payload && !Array.isArray(payload)) {
    return payload.data;
  }
  return payload;
}

export default api;
