import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { addToWatchlist, getWatchlist, removeFromWatchlist } from "../services/watchlistService";
import { getErrorMessage } from "../services/api";

/** The set of watched symbols + an optimistic toggle (used by star buttons). */
export function useWatchlistSymbols() {
  const { user } = useAuth();
  const toast = useToast();
  const [symbols, setSymbols] = useState(() => new Set());
  const [pending, setPending] = useState(() => new Set());

  useEffect(() => {
    let alive = true;
    getWatchlist()
      .then((list) => alive && setSymbols(new Set(list.map((w) => w.symbol))))
      .catch(() => {}); // stars just stay empty if the watchlist can't load
    return () => {
      alive = false;
    };
  }, [user.id]);

  const toggle = useCallback(
    async (symbol) => {
      const watched = symbols.has(symbol);
      setPending((p) => new Set(p).add(symbol));
      setSymbols((s) => {
        const next = new Set(s);
        watched ? next.delete(symbol) : next.add(symbol);
        return next;
      });
      try {
        if (watched) await removeFromWatchlist(symbol);
        else await addToWatchlist(symbol);
        toast.success(watched ? `${symbol} removed from watchlist` : `${symbol} added to watchlist`);
      } catch (err) {
        // roll back
        setSymbols((s) => {
          const next = new Set(s);
          watched ? next.add(symbol) : next.delete(symbol);
          return next;
        });
        toast.error(getErrorMessage(err), "Watchlist not updated");
      } finally {
        setPending((p) => {
          const next = new Set(p);
          next.delete(symbol);
          return next;
        });
      }
    },
    [symbols, user.id, toast]
  );

  return { symbols, pending, toggle };
}
