export type AnalyticsRow = {
  page: string;
  source: string;
  device: string;
  sessions: number;
  bounceRate: number;
  avgDuration: string;
  conversions: number;
};

export type FilterState = {
  query: string;
  source: "" | "organic" | "paid" | "direct" | "social" | "referral";
  device: "" | "desktop" | "mobile" | "tablet";
};

export type SortKey =
  | "page"
  | "source"
  | "device"
  | "sessions"
  | "bounceRate"
  | "avgDuration"
  | "conversions";

export type SortDir = "asc" | "desc";

export type SortState = {
  key: SortKey;
  dir: SortDir;
};

export type AnalyticsQuery = {
  filters: FilterState;
  sort: SortState;
  page: number;
  pageSize: number;
};

export type AnalyticsResponse = {
  rows: AnalyticsRow[];
  totalRows: number;
  page: number;
  pageCount: number;
};
