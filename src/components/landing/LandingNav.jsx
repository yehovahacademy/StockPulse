import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Logo from "../ui/Logo";
import { scrollToId } from "../../hooks/useSmoothScroll";
import { useAuth } from "../../context/AuthContext";

const LINKS = [
  { id: "features", label: "Features" },
  { id: "story", label: "Why StockPulse" },
  { id: "how", label: "How it works" },
];

export default function LandingNav() {
  const [scrolled, setScrolled] = useState(false);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="landing-nav fixed inset-x-0 top-0 z-50 px-4 pt-4">
      <nav
        className={`mx-auto flex max-w-6xl items-center justify-between rounded-2xl px-4 py-2.5 transition-all duration-500 ${
          scrolled ? "glass shadow-xl shadow-black/30" : "border border-transparent"
        }`}
      >
        <Link to="/" aria-label="StockPulse home">
          <Logo size={30} />
        </Link>
        <div className="hidden items-center gap-1 md:flex">
          {LINKS.map((l) => (
            <button
              key={l.id}
              onClick={() => scrollToId(l.id)}
              className="rounded-lg px-3.5 py-2 text-sm text-mist-400 transition-colors hover:text-white"
            >
              {l.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          {isAuthenticated ? (
            <Link to="/dashboard" className="btn btn-primary !py-2 text-sm">
              Open dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" className="hidden rounded-lg px-3.5 py-2 text-sm font-medium text-mist-200 hover:text-white sm:block">
                Log in
              </Link>
              <Link to="/register" className="btn btn-primary !py-2 text-sm">
                Get started
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
