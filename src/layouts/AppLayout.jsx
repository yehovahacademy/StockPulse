import { useEffect, useRef, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import Logo from "../components/ui/Logo";
import Icon from "../components/ui/Icon";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useIntro } from "../context/IntroContext";
import { useAsync } from "../hooks/useAsync";
import { getDashboard } from "../services/dashboardService";
import { firstName, formatUSD, formatPct } from "../utils/format";
import { ChatProvider } from "../context/ChatContext";
import ChatLauncher from "../components/chat/ChatLauncher";

const NAV = [
  { to: "/dashboard", label: "Dashboard", icon: "dashboard" },
  { to: "/stocks", label: "Stocks", icon: "stocks" },
  { to: "/watchlist", label: "Watchlist", icon: "watchlist" },
  { to: "/portfolio", label: "Portfolio", icon: "portfolio" },
  { to: "/assistant", label: "AI Assistant", icon: "sparkles" },
];

const COLLAPSE_KEY = "stockpulse_sidebar_collapsed";

function SidebarNav({ onNavigate, collapsed = false }) {
  const location = useLocation();
  const listRef = useRef(null);
  const indicatorRef = useRef(null);
  const activeIndex = NAV.findIndex((n) => location.pathname.startsWith(n.to));

  // Glide the highlight pill to the active link
  useEffect(() => {
    const link = listRef.current?.querySelectorAll("a")[activeIndex];
    if (!link || !indicatorRef.current) return;
    gsap.to(indicatorRef.current, {
      y: link.offsetTop,
      height: link.offsetHeight,
      opacity: 1,
      duration: 0.5,
      ease: "power3.out",
    });
  }, [activeIndex]);

  return (
    <nav ref={listRef} className="relative flex flex-col gap-1">
      <span ref={indicatorRef} className="absolute top-0 left-0 w-full rounded-xl border border-violet/25 bg-gradient-to-r from-violet/15 to-cyan/5 opacity-0" aria-hidden="true">
        <span className="absolute top-1/2 -left-px h-5 w-[3px] -translate-y-1/2 rounded-full bg-gradient-to-b from-violet to-cyan" />
      </span>
      {NAV.map((n) => (
        <NavLink
          key={n.to}
          to={n.to}
          onClick={onNavigate}
          title={collapsed ? n.label : undefined}
          className={({ isActive }) =>
            `relative z-10 flex items-center gap-3 rounded-xl py-2.5 text-sm font-medium transition-colors ${collapsed ? "justify-center px-0" : "px-3.5"} ${
              isActive ? "text-fg" : "text-mist-400 hover:text-fg"
            }`
          }
        >
          <Icon name={n.icon} className="h-[18px] w-[18px] shrink-0" />
          <span className={collapsed ? "sr-only" : ""}>{n.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

/** Dark "Total investment" card at the top of the sidebar (always dark, like a bank card). */
function InvestmentCard() {
  const [hidden, setHidden] = useState(false);
  // Same endpoint as the dashboard; the server's price cache makes the second call cheap
  const dash = useAsync(() => getDashboard(), []);
  const s = dash.data?.summary;
  const loading = dash.loading;
  const totals = { value: s?.currentValue ?? null, invested: s?.invested ?? 0, pnlPct: s?.pnlPct ?? null };
  const shown = totals.value ?? totals.invested;

  return (
    <NavLink to="/portfolio" className="force-dark group relative mb-7 block overflow-hidden rounded-2xl border border-line bg-gradient-to-br from-ink-800 to-ink-950 p-4 shadow-xl shadow-black/20">
      {/* fingerprint-ish rings */}
      <svg className="pointer-events-none absolute -top-6 -right-8 h-32 w-32 text-fg/[0.06] transition-transform duration-700 group-hover:rotate-12" viewBox="0 0 100 100" fill="none" stroke="currentColor" aria-hidden="true">
        {[12, 20, 28, 36, 44].map((r) => (
          <circle key={r} cx="50" cy="50" r={r} strokeWidth="3" strokeDasharray={`${r * 2} ${r / 2}`} />
        ))}
      </svg>
      <p className="relative text-xs text-mist-400">{totals.value !== null ? "Total investment" : "Total invested"}</p>
      <div className="relative mt-1 flex items-center gap-2">
        <p className="num text-xl font-semibold text-fg">{loading ? "…" : hidden ? "$ ••••••" : formatUSD(shown)}</p>
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            setHidden((h) => !h);
          }}
          className="rounded-md p-1 text-mist-500 hover:text-fg"
          aria-label={hidden ? "Show amount" : "Hide amount"}
        >
          <Icon name={hidden ? "eye" : "eyeOff"} className="h-3.5 w-3.5" />
        </button>
      </div>
      {!loading && totals.pnlPct !== null && (
        <p className={`num relative mt-1 text-xs font-medium ${totals.pnlPct >= 0 ? "text-up" : "text-down"}`}>
          {formatPct(totals.pnlPct)} {totals.pnlPct >= 0 ? "↑" : "↓"} <span className="text-mist-500">all time</span>
        </p>
      )}
    </NavLink>
  );
}

function UserCard({ onLogout, collapsed = false }) {
  const { user } = useAuth();
  const initial = (
    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-violet to-cyan font-display text-sm font-bold text-white">
      {firstName(user).charAt(0).toUpperCase()}
    </span>
  );
  if (collapsed) {
    return (
      <div className="flex flex-col items-center gap-2">
        {initial}
        <button onClick={onLogout} className="rounded-lg p-2 text-mist-400 transition-colors hover:bg-down/10 hover:text-down" title="Log out" aria-label="Log out">
          <Icon name="logout" className="h-[18px] w-[18px]" />
        </button>
      </div>
    );
  }
  return (
    <div className="card flex items-center gap-3 !rounded-2xl p-3">
      {initial}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-fg">{user?.name || firstName(user)}</p>
        <p className="truncate text-xs text-mist-500">{user?.email}</p>
      </div>
      <button onClick={onLogout} className="rounded-lg p-2 text-mist-400 transition-colors hover:bg-down/10 hover:text-down" title="Log out" aria-label="Log out">
        <Icon name="logout" className="h-[18px] w-[18px]" />
      </button>
    </div>
  );
}

/** Sun ↔ moon button; the icon spins as it swaps. */
function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const iconRef = useRef(null);
  const light = theme === "light";
  const onClick = () => {
    gsap.fromTo(iconRef.current, { rotate: -90, scale: 0.4, opacity: 0 }, { rotate: 0, scale: 1, opacity: 1, duration: 0.5, ease: "back.out(2)" });
    toggleTheme();
  };
  return (
    <button
      onClick={onClick}
      className="grid h-9 w-9 place-items-center rounded-xl border border-line bg-ink-900 text-mist-200 transition-colors hover:border-ink-600 hover:text-fg"
      title={light ? "Switch to dark mode" : "Switch to light mode"}
      aria-label={light ? "Switch to dark mode" : "Switch to light mode"}
    >
      <span ref={iconRef} className="grid place-items-center">
        <Icon name={light ? "moon" : "sun"} className="h-[18px] w-[18px]" />
      </span>
    </button>
  );
}

/** On/off switch for the intro film. */
function IntroToggle() {
  const { enabled, setIntroEnabled } = useIntro();
  return (
    <label className="hidden cursor-pointer items-center gap-2.5 rounded-xl border border-line bg-ink-900 px-3 py-1.5 text-xs font-medium text-mist-400 md:flex" title="Also play the intro when you log in and out (it always plays when you open the site)">
      <Icon name="film" className="h-4 w-4" />
      Intro
      <button type="button" role="switch" aria-checked={enabled} aria-label="Play intro on login and logout" className="switch" onClick={() => setIntroEnabled(!enabled)} />
    </label>
  );
}

export default function AppLayout() {
  const { logout, user } = useAuth();
  const intro = useIntro();
  const navigate = useNavigate();
  const location = useLocation();
  const mainRef = useRef(null);
  const [drawer, setDrawer] = useState(false);
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(COLLAPSE_KEY) === "1");
  const [query, setQuery] = useState("");

  const toggleCollapsed = () =>
    setCollapsed((c) => {
      localStorage.setItem(COLLAPSE_KEY, c ? "0" : "1");
      return !c;
    });

  // Outro film plays first; we log out once the curtains have closed over the page
  const onLogout = () => {
    setDrawer(false);
    intro.play("exit", {
      name: firstName(user),
      onCovered: () => {
        logout();
        navigate("/login", { replace: true });
      },
    });
  };

  const onSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    navigate(`/stocks?q=${encodeURIComponent(q)}`);
    setQuery("");
  };

  // Page transition on every route change
  useGSAP(
    () => {
      gsap.fromTo(".page", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.55, ease: "power3.out", clearProps: "transform" });
    },
    { scope: mainRef, dependencies: [location.pathname] }
  );

  useEffect(() => setDrawer(false), [location.pathname]);

  return (
    <ChatProvider>
    <div className="min-h-screen">
      {/* Desktop sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-line bg-ink-900/80 py-5 backdrop-blur-xl transition-[width,padding] duration-300 ease-out lg:flex ${
          collapsed ? "w-[76px] px-3" : "w-64 px-5"
        }`}
      >
        <div className={`mb-8 flex items-center ${collapsed ? "justify-center" : "px-1.5"}`}>
          <NavLink to="/dashboard" aria-label="StockPulse dashboard">
            <Logo animate withText={!collapsed} />
          </NavLink>
        </div>

        {/* Collapse toggle sits on the sidebar's edge */}
        <button
          onClick={toggleCollapsed}
          className="absolute top-7 -right-3.5 grid h-7 w-7 place-items-center rounded-full border border-line bg-ink-900 text-mist-400 shadow-md transition-colors hover:border-violet/50 hover:text-fg"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <Icon name={collapsed ? "chevronRight" : "chevronLeft"} className="h-3.5 w-3.5" strokeWidth={2.4} />
        </button>

        {!collapsed && <InvestmentCard />}
        {!collapsed && <p className="mb-3 px-3.5 text-[11px] font-semibold tracking-[0.2em] text-mist-500 uppercase">Menu</p>}
        <SidebarNav collapsed={collapsed} />
        <div className="mt-auto">
          <UserCard onLogout={onLogout} collapsed={collapsed} />
        </div>
      </aside>

      {/* Mobile drawer */}
      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink-950/70 backdrop-blur-sm" onClick={() => setDrawer(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-72 flex-col border-r border-line bg-ink-900 p-5">
            <div className="mb-8 flex items-center justify-between">
              <Logo />
              <button onClick={() => setDrawer(false)} className="rounded-lg p-1.5 text-mist-400 hover:text-fg" aria-label="Close menu">
                <Icon name="close" />
              </button>
            </div>
            <InvestmentCard />
            <SidebarNav onNavigate={() => setDrawer(false)} />
            <div className="mt-auto">
              <UserCard onLogout={onLogout} />
            </div>
          </aside>
        </div>
      )}

      <div className={`transition-[padding] duration-300 ease-out ${collapsed ? "lg:pl-[76px]" : "lg:pl-64"}`}>
        <header className="sticky top-0 z-30 border-b border-line bg-ink-950/75 backdrop-blur-xl">
          <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6">
            <button onClick={() => setDrawer(true)} className="rounded-lg p-2 text-mist-200 hover:bg-ink-800 lg:hidden" aria-label="Open menu">
              <Icon name="menu" />
            </button>
            <form onSubmit={onSearch} className="relative max-w-md flex-1">
              <Icon name="search" className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-mist-500" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search stocks — e.g. AAPL, Tesla"
                className="input !rounded-xl !py-2 pl-10 text-sm"
                aria-label="Search stocks"
              />
            </form>
            <div className="ml-auto flex items-center gap-2">
              <div className="hidden items-center gap-2 rounded-xl border border-line bg-ink-900 px-3 py-2 text-xs text-mist-400 sm:flex">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-up opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-up" />
                </span>
                US market
              </div>
              <IntroToggle />
              <ThemeToggle />
            </div>
          </div>
        </header>

        <main ref={mainRef} className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          <div className="page" key={location.pathname}>
            <Outlet />
          </div>
        </main>
      </div>

      {/* Outside .page so the page transition's transform doesn't trap the fixed panel */}
      <ChatLauncher />
    </div>
    </ChatProvider>
  );
}
