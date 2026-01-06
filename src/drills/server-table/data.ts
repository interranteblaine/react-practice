import type { AnalyticsQuery, AnalyticsResponse, AnalyticsRow } from "./types";
import { applyFilters, applyPagination, applySort } from "./utils";

const MOCK_DATA: AnalyticsRow[] = [
  {
    page: "/home",
    source: "organic",
    device: "desktop",
    sessions: 12450,
    bounceRate: 32.4,
    avgDuration: "3:24",
    conversions: 245,
  },
  {
    page: "/pricing",
    source: "paid",
    device: "mobile",
    sessions: 8920,
    bounceRate: 45.2,
    avgDuration: "2:15",
    conversions: 892,
  },
  {
    page: "/features",
    source: "direct",
    device: "desktop",
    sessions: 15680,
    bounceRate: 28.1,
    avgDuration: "4:32",
    conversions: 1234,
  },
  {
    page: "/blog/getting-started",
    source: "social",
    device: "mobile",
    sessions: 6740,
    bounceRate: 58.7,
    avgDuration: "1:42",
    conversions: 89,
  },
  {
    page: "/pricing",
    source: "organic",
    device: "tablet",
    sessions: 4230,
    bounceRate: 38.9,
    avgDuration: "2:48",
    conversions: 412,
  },
  {
    page: "/home",
    source: "referral",
    device: "desktop",
    sessions: 9560,
    bounceRate: 25.3,
    avgDuration: "3:55",
    conversions: 567,
  },
  {
    page: "/docs",
    source: "direct",
    device: "desktop",
    sessions: 11200,
    bounceRate: 42.6,
    avgDuration: "5:12",
    conversions: 178,
  },
  {
    page: "/signup",
    source: "paid",
    device: "mobile",
    sessions: 3890,
    bounceRate: 22.1,
    avgDuration: "1:38",
    conversions: 1456,
  },
];

type FetchAnalyticsOptions = {
  signal?: AbortSignal;
  delayMs?: number;
  failRate?: number; // 0..1
};

export function fetchAnalytics(
  query: AnalyticsQuery,
  opts: FetchAnalyticsOptions = {}
): Promise<AnalyticsResponse> {
  const { signal, delayMs = 300, failRate = 0 } = opts;

  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
    }

    const timer = setTimeout(() => {
      if (failRate > 0 && Math.random() < failRate) {
        reject(new Error("Failed to load analytics"));
        return;
      }

      const filtered = applyFilters(MOCK_DATA, query.filters);
      const sorted = applySort(filtered, query.sort);
      const { pageRows, pageCount, currentPage } = applyPagination(
        sorted,
        query.page,
        query.pageSize
      );

      resolve({
        rows: pageRows,
        totalRows: filtered.length,
        page: currentPage,
        pageCount,
      });
    }, delayMs);

    const onAbort = () => {
      clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    };

    signal?.addEventListener("abort", onAbort, { once: true });
  });
}
