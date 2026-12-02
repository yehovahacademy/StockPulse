import api from "./api";

// POST /api/auth/login    { email, password }        → { token, user }
// POST /api/auth/register { name, email, password }  → { token, user }

export async function login({ email, password }) {
  const { data } = await api.post("/auth/login", { email, password });
  return data;
}

export async function register({ name, email, password }) {
  const { data } = await api.post("/auth/register", { name, email, password });
  return data;
}
