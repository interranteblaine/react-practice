import { useMemo } from "react";
import "./ServerTable.css";
import type { AnalyticsRow, FilterState, SortKey, SortState } from "./types";
import { useAnalytics } from "./useAnalytics";
import { useUrlTableState } from "./useUrlTableState";
import { applyFilters, applyPagination, applySort } from "./utils";

const PAGE_SIZE = 3;

export function ServerTable() {
  const { data, loading, error, refetch } = useAnalytics();
  const {
    filters,
    sort,
    page,
    setQuery,
    setSource,
    setDevice,
    clearFilters,
    setSort,
    nextPage,
    prevPage,
  } = useUrlTableState();

  const filteredRows = useMemo(
    () => applyFilters(data, filters),
    [data, filters]
  );

  const sortedRows = useMemo(
    () => applySort(filteredRows, sort),
    [filteredRows, sort]
  );

  const { pageRows, pageCount, currentPage } = useMemo(
    () => applyPagination(sortedRows, page, PAGE_SIZE),
    [sortedRows, page]
  );

  return (
    <div className="server-table">
      <PageHeader />
      <FilterBar
        filters={filters}
        setQuery={setQuery}
        setSource={setSource}
        setDevice={setDevice}
        onClear={clearFilters}
        disabled={loading}
      />
      <Table
        rows={pageRows}
        isLoading={loading}
        error={error ? error.message : null}
        onRetry={refetch}
        sort={sort}
        onSort={setSort}
      />
      <Pagination
        page={currentPage}
        pageCount={pageCount}
        canPrev={currentPage > 1}
        canNext={currentPage < pageCount}
        onPrev={prevPage}
        onNext={nextPage}
      />
    </div>
  );
}

function PageHeader() {
  return (
    <>
      <h1>Server Table</h1>
      <p>
        Server-side filterable table with query + multi-filter + sort +
        pagination.
      </p>
    </>
  );
}

type FilterBarProps = {
  filters: FilterState;
  setQuery: (q: string) => void;
  setSource: (s: FilterState["source"]) => void;
  setDevice: (d: FilterState["device"]) => void;
  onClear: () => void;
  disabled?: boolean;
};

function FilterBar({
  filters,
  setQuery,
  setSource,
  setDevice,
  onClear,
  disabled,
}: FilterBarProps) {
  return (
    <div className="filter-bar">
      <input
        type="text"
        placeholder="Search pages..."
        className="search-input"
        value={filters.query}
        onChange={(e) => setQuery(e.target.value)}
        disabled={disabled}
      />

      <select
        className="filter-select"
        value={filters.source}
        onChange={(e) => setSource(e.target.value as FilterState["source"])}
        disabled={disabled}
      >
        <option value="">All Sources</option>
        <option value="organic">Organic</option>
        <option value="paid">Paid</option>
        <option value="direct">Direct</option>
        <option value="social">Social</option>
        <option value="referral">Referral</option>
      </select>

      <select
        className="filter-select"
        value={filters.device}
        onChange={(e) => setDevice(e.target.value as FilterState["device"])}
        disabled={disabled}
      >
        <option value="">All Devices</option>
        <option value="desktop">Desktop</option>
        <option value="mobile">Mobile</option>
        <option value="tablet">Tablet</option>
      </select>

      <button className="clear-filters" onClick={onClear} disabled={disabled}>
        Clear Filters
      </button>
    </div>
  );
}

type TableProps = {
  rows: AnalyticsRow[];
  isLoading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  sort: SortState;
  onSort: (k: SortKey) => void;
};

function Table({ rows, isLoading, error, onRetry, sort, onSort }: TableProps) {
  const colCount = 7;

  let statusRow: React.ReactNode = null;

  if (error) {
    statusRow = (
      <tr>
        <td colSpan={colCount} role="alert">
          <div>
            <span>Error loading data.</span>
            {onRetry && <button onClick={onRetry}>Retry</button>}
          </div>
        </td>
      </tr>
    );
  } else if (isLoading) {
    statusRow = (
      <tr>
        <td colSpan={colCount}>Loading...</td>
      </tr>
    );
  } else if (rows.length === 0) {
    statusRow = (
      <tr>
        <td colSpan={colCount}>No results.</td>
      </tr>
    );
  }

  return (
    <table aria-busy={isLoading ? true : undefined}>
      <thead>
        <tr>
          <SortTh label="Page" col="page" sort={sort} onSort={onSort} />
          <SortTh label="Source" col="source" sort={sort} onSort={onSort} />
          <SortTh label="Device" col="device" sort={sort} onSort={onSort} />
          <SortTh label="Sessions" col="sessions" sort={sort} onSort={onSort} />
          <SortTh
            label="Bounce Rate"
            col="bounceRate"
            sort={sort}
            onSort={onSort}
          />
          <SortTh
            label="Avg Duration"
            col="avgDuration"
            sort={sort}
            onSort={onSort}
          />
          <SortTh
            label="Conversions"
            col="conversions"
            sort={sort}
            onSort={onSort}
          />
        </tr>
      </thead>
      <tbody>
        {statusRow ??
          rows.map((r) => (
            <tr key={r.page + r.source + r.device}>
              <td>{r.page}</td>
              <td>{r.source}</td>
              <td>{r.device}</td>
              <td>{r.sessions}</td>
              <td>{r.bounceRate}</td>
              <td>{r.avgDuration}</td>
              <td>{r.conversions}</td>
            </tr>
          ))}
      </tbody>
    </table>
  );
}

type SortThProps = {
  label: string;
  col: SortKey;
  sort: SortState;
  onSort: (k: SortKey) => void;
};

function SortTh({ label, col, sort, onSort }: SortThProps) {
  const active = sort.key === col;
  const indicator = active ? (sort.dir === "asc" ? "▲" : "▼") : "";

  return (
    <th
      scope="col"
      aria-sort={
        active ? (sort.dir === "asc" ? "ascending" : "descending") : "none"
      }
    >
      <button type="button" className="th-sort" onClick={() => onSort(col)}>
        <span className="th-sort__label">{label}</span>
        <span className="th-sort__indicator" aria-hidden="true">
          {indicator}
        </span>
      </button>
    </th>
  );
}

type PaginationProps = {
  page: number;
  pageCount: number;
  canPrev: boolean;
  canNext: boolean;
  onPrev: () => void;
  onNext: () => void;
};

function Pagination({
  page,
  pageCount,
  canPrev,
  canNext,
  onPrev,
  onNext,
}: PaginationProps) {
  return (
    <div className="pagination">
      <button disabled={!canPrev} onClick={onPrev}>
        Previous
      </button>
      <span>
        Page {page} of {pageCount}
      </span>
      <button disabled={!canNext} onClick={onNext}>
        Next
      </button>
    </div>
  );
}
