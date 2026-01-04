import type {
  AnalyticsRow,
  FilterState,
  SortDir,
  SortKey,
  SortState,
} from "./types";

export function applyFilters(
  rows: AnalyticsRow[],
  f: FilterState
): AnalyticsRow[] {
  const q = f.query.trim().toLowerCase();

  return rows.filter((r) => {
    if (q && !r.page.toLocaleLowerCase().includes(q)) return false;
    if (f.source && r.source !== f.source) return false;
    if (f.device && r.device !== f.device) return false;
    return true;
  });
}

function compare(a: unknown, b: unknown): number {
  if (typeof a === "number" && typeof b === "number") {
    return a - b;
  }
  return String(a).localeCompare(String(b));
}

export function applySort(
  rows: AnalyticsRow[],
  sort: SortState
): AnalyticsRow[] {
  const dir = sort.dir === "asc" ? 1 : -1;
  return [...rows].sort((ra, rb) => dir * compare(ra[sort.key], rb[sort.key]));
}

export function applyPagination(
  rows: AnalyticsRow[],
  page: number,
  pageSize: number
): { pageRows: AnalyticsRow[]; pageCount: number; currentPage: number } {
  const size = Math.max(1, pageSize);
  const pageCount = Math.max(1, Math.ceil(rows.length / size));
  const currentPage = Math.min(page, pageCount);
  const start = (currentPage - 1) * size;
  const end = start + size;
  const pageRows = rows.slice(start, end);
  return { pageRows, pageCount, currentPage };
}

export function parseQuery(raw: string | null): string {
  return (raw ?? "").trim();
}

export function parseSource(raw: string | null): FilterState["source"] {
  switch (raw) {
    case "organic":
    case "paid":
    case "direct":
    case "social":
    case "referral":
      return raw;
    default:
      return "";
  }
}

export function parseDevice(raw: string | null): FilterState["device"] {
  switch (raw) {
    case "desktop":
    case "mobile":
    case "tablet":
      return raw;
    default:
      return "";
  }
}

export function parsePage(raw: string | null): number {
  const n = Number(raw ?? "1");
  return Number.isFinite(n) && n > 1 ? Math.floor(n) : 1;
}

export function parseSortDir(raw: string | null, fallback: SortDir): SortDir {
  return raw === "asc" || raw === "desc" ? raw : fallback;
}

export function parseSortKey(raw: string | null, fallback: SortKey): SortKey {
  switch (raw) {
    case "page":
    case "source":
    case "device":
    case "sessions":
    case "bounceRate":
    case "avgDuration":
    case "conversions":
      return raw;
    default:
      return fallback;
  }
}

export function parseSort(
  keyRaw: string | null,
  dirRaw: string | null,
  fallback: SortState
): SortState {
  return {
    key: parseSortKey(keyRaw, fallback.key),
    dir: parseSortDir(dirRaw, fallback.dir),
  };
}
