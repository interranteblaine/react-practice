import { useCallback, useEffect, useRef, useState } from "react";
import type { AnalyticsRow } from "./types";
import { fetchAnalytics } from "./data";

export function useAnalytics() {
  const [data, setData] = useState<AnalyticsRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const controllerRef = useRef<AbortController | null>(null);

  const load = useCallback(async () => {
    controllerRef.current?.abort();

    const controller = new AbortController();
    controllerRef.current = controller;

    setLoading(true);
    setError(null);

    try {
      const rows = await fetchAnalytics({
        signal: controller.signal,
      });

      if (!controller.signal.aborted) {
        setData(rows);
      }
    } catch (e) {
      // Ignore abort errors
      if (e instanceof DOMException && e.name === "AbortError") return;
      setError(e as Error);
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    load();
    return () => controllerRef.current?.abort();
  }, [load]);

  return { data, loading, error, refetch: load };
}

// export function useAnalytics() {
//   const [data, setData] = useState<AnalyticsRow[]>([]);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState<Error | null>(null);

//   // Tracks the latest request so stale responses don't win
//   const requestIdRef = useRef(0);

//   const load = useCallback(async () => {
//     const requestId = ++requestIdRef.current;

//     setLoading(true);
//     setError(null);

//     try {
//       const rows = await fetchAnalytics();

//       // Only update state if this is the latest request
//       if (requestId === requestIdRef.current) {
//         setData(rows);
//       }
//     } catch (e) {
//       if (requestId === requestIdRef.current) {
//         setError(e as Error);
//       }
//     } finally {
//       if (requestId === requestIdRef.current) {
//         setLoading(false);
//       }
//     }
//   }, []);

//   useEffect(() => {
//     load();
//   }, [load]);

//   return { data, loading, error, refetch: load };
// }
