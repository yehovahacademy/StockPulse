import { useCallback, useEffect, useRef, useState } from "react";
import { getErrorMessage } from "../services/api";

/**
 * Runs an async loader on mount (and whenever deps change).
 * Returns { data, error, loading, reload, setData }.
 */
export function useAsync(loader, deps = [], { immediate = true, initial = null } = {}) {
  const [data, setData] = useState(initial);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(immediate);
  const callId = useRef(0);

  const run = useCallback(async () => {
    const id = ++callId.current;
    setLoading(true);
    setError(null);
    try {
      const result = await loader();
      if (id === callId.current) setData(result);
      return result;
    } catch (err) {
      if (id === callId.current) setError(getErrorMessage(err));
      return undefined;
    } finally {
      if (id === callId.current) setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    if (immediate) run();
  }, [run, immediate]);

  return { data, error, loading, reload: run, setData };
}
