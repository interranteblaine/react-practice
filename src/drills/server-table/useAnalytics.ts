import { useCallback, useEffect, useRef, useState } from "react";
import type { AnalyticsResponse, FilterState, SortState } from "./types";
import { fetchAnalytics } from "./data";

type UseAnalyticsArgs = {
  query: FilterState["query"];
  source: FilterState["source"];
  device: FilterState["device"];
  sortKey: SortState["key"];
  sortDir: SortState["dir"];
  page: number;
  pageSize: number;
};

export function useAnalytics({
  query,
  source,
  device,
  sortKey,
  sortDir,
  page,
  pageSize,
}: UseAnalyticsArgs): {
  data: AnalyticsResponse | null;
  loading: boolean;
  error: Error | null;
  refetch: () => void;
} {
  const [data, setData] = useState<AnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const controllerRef = useRef<AbortController | null>(null);

  const requestIdRef = useRef(0);

  const load = useCallback(async () => {
    requestIdRef.current += 1;
    const requestId = requestIdRef.current;

    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    setLoading(true);
    setError(null);

    try {
      const res = await fetchAnalytics(
        {
          filters: { query, source, device },
          sort: { key: sortKey, dir: sortDir },
          page,
          pageSize,
        },
        {
          signal: controller.signal,
        }
      );

      if (requestId === requestIdRef.current && !controller.signal.aborted) {
        setData(res);
      }
    } catch (e) {
      // Ignore abort errors
      if (e instanceof DOMException && e.name === "AbortError") return;

      if (requestId === requestIdRef.current && !controller.signal.aborted) {
        setError(e as Error);
      }
    } finally {
      if (requestId === requestIdRef.current && !controller.signal.aborted) {
        setLoading(false);
      }
    }
  }, [query, source, device, sortKey, sortDir, page, pageSize]);

  useEffect(() => {
    load();
    return () => controllerRef.current?.abort();
  }, [load]);

  return { data, loading, error, refetch: load };
}
