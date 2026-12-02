import { createContext, useCallback, useContext, useEffect, useState } from "react";

const THEME_KEY = "stockpulse_theme";
const ThemeContext = createContext(null);

// index.html already put the right class on <html> before React loaded
const initialTheme = () => (document.documentElement.classList.contains("light") ? "light" : "dark");

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(initialTheme);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("light", theme === "light");
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "light" ? "#f3f5f9" : "#05070d");
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    const root = document.documentElement;
    // Cross-fade colours only while switching, so normal hovers stay snappy
    root.classList.add("theme-switching");
    setTheme((t) => (t === "light" ? "dark" : "light"));
    window.setTimeout(() => root.classList.remove("theme-switching"), 400);
  }, []);

  return <ThemeContext.Provider value={{ theme, toggleTheme }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx;
}
