import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import * as authService from "../services/authService";
import { TOKEN_KEY, USER_KEY } from "../services/api";

const AuthContext = createContext(null);

const readUser = () => {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY)) ?? null;
  } catch {
    return null;
  }
};

/** Decode the JWT payload (no verification — that's the server's job) to check expiry. */
const isTokenExpired = (token) => {
  try {
    const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    return payload.exp ? payload.exp * 1000 < Date.now() : false;
  } catch {
    return true;
  }
};

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => {
    const t = localStorage.getItem(TOKEN_KEY);
    return t && !isTokenExpired(t) ? t : null;
  });
  const [user, setUser] = useState(() => (token ? readUser() : null));

  const saveSession = useCallback(({ token: t, user: u }) => {
    if (!t) throw new Error("The server didn't return a login token.");
    localStorage.setItem(TOKEN_KEY, t);
    localStorage.setItem(USER_KEY, JSON.stringify(u ?? null));
    setToken(t);
    setUser(u ?? null);
    return u ?? null;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    // Drop any saved AI-assistant conversations (see ChatContext)
    Object.keys(sessionStorage)
      .filter((k) => k.startsWith("stockpulse_chat_"))
      .forEach((k) => sessionStorage.removeItem(k));
    setToken(null);
    setUser(null);
  }, []);

  const login = useCallback(async (credentials) => saveSession(await authService.login(credentials)), [saveSession]);

  const register = useCallback(
    async (details) => {
      const data = await authService.register(details);
      // If register doesn't return a token, sign in with the same credentials
      if (data?.token) return saveSession(data);
      return saveSession(await authService.login({ email: details.email, password: details.password }));
    },
    [saveSession]
  );

  // api.js fires this when any request comes back 401
  useEffect(() => {
    const onLogout = () => logout();
    window.addEventListener("stockpulse:logout", onLogout);
    return () => window.removeEventListener("stockpulse:logout", onLogout);
  }, [logout]);

  const value = useMemo(
    () => ({ token, user, isAuthenticated: Boolean(token), login, register, logout }),
    [token, user, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
