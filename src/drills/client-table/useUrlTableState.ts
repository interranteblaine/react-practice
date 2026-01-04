import { useSearchParams } from "react-router";
import type { FilterState, SortKey, SortState } from "./types";
import { useCallback, useMemo } from "react";
import {
  parseDevice,
  parsePage,
  parseQuery,
  parseSort,
  parseSource,
} from "./utils";

const DEFAULT_FILTERS: FilterState = {
  query: "",
  source: "",
  device: "",
};

const DEFAULT_SORT: SortState = {
  key: "sessions",
  dir: "desc",
};

function read(sp: URLSearchParams): {
  filters: FilterState;
  sort: SortState;
  page: number;
} {
  const filters: FilterState = {
    query: parseQuery(sp.get("query")),
    source: parseSource(sp.get("source")),
    device: parseDevice(sp.get("device")),
  };

  const sort: SortState = parseSort(
    sp.get("sort"),
    sp.get("dir"),
    DEFAULT_SORT
  );

  const page = parsePage(sp.get("page"));

  return { filters, sort, page };
}

function writeFilters(sp: URLSearchParams, f: FilterState): URLSearchParams {
  const next = new URLSearchParams(sp);

  const query = f.query.trim();
  if (query) {
    next.set("query", query);
  } else {
    next.delete("query");
  }

  if (f.source) {
    next.set("source", f.source);
  } else {
    next.delete("source");
  }

  if (f.device) {
    next.set("device", f.device);
  } else {
    next.delete("device");
  }

  return next;
}

function writeSort(sp: URLSearchParams, sort: SortState): URLSearchParams {
  const next = new URLSearchParams(sp);

  next.set("sort", sort.key);
  next.set("dir", sort.dir);

  return next;
}

function writePage(sp: URLSearchParams, page: number): URLSearchParams {
  const next = new URLSearchParams(sp);

  if (page > 1) {
    next.set("page", String(page));
  } else {
    next.delete("page");
  }

  return next;
}

type UrlTableState = {
  filters: FilterState;
  sort: SortState;
  page: number;

  setQuery: (q: string) => void;
  setSource: (s: FilterState["source"]) => void;
  setDevice: (d: FilterState["device"]) => void;
  clearFilters: () => void;

  setSort: (key: SortKey) => void;

  nextPage: () => void;
  prevPage: () => void;
};

export function useUrlTableState(): UrlTableState {
  const [sp, setSp] = useSearchParams();
  const { filters, page, sort } = useMemo(() => read(sp), [sp]);

  const commitFilters = useCallback(
    (updater: (current: FilterState) => FilterState) => {
      setSp(
        (prev) => {
          const { filters } = read(prev);
          const next = updater(filters);
          return writePage(writeFilters(prev, next), 1);
        },
        {
          replace: true,
        }
      );
    },
    [setSp]
  );

  const setQuery = useCallback(
    (query: string) => commitFilters((prev) => ({ ...prev, query })),
    [commitFilters]
  );

  const setSource = useCallback(
    (source: FilterState["source"]) =>
      commitFilters((prev) => ({ ...prev, source })),
    [commitFilters]
  );

  const setDevice = useCallback(
    (device: FilterState["device"]) =>
      commitFilters((prev) => ({ ...prev, device })),
    [commitFilters]
  );

  const clearFilters = useCallback(
    () => commitFilters(() => DEFAULT_FILTERS),
    [commitFilters]
  );

  const commitSort = useCallback(
    (updater: (current: SortState) => SortState) => {
      setSp(
        (prev) => {
          const { sort } = read(prev);
          const next = updater(sort);
          return writePage(writeSort(prev, next), 1);
        },
        {
          replace: true,
        }
      );
    },
    [setSp]
  );

  const setSort = useCallback(
    (key: SortKey) => {
      commitSort((current) => {
        return current.key === key
          ? { key, dir: current.dir === "asc" ? "desc" : "asc" }
          : { key, dir: current.dir };
      });
    },
    [commitSort]
  );

  const commitPage = useCallback(
    (updater: (current: number) => number) => {
      setSp(
        (prev) => {
          const { page } = read(prev);
          const next = updater(page);
          return writePage(prev, next);
        },
        { replace: false }
      );
    },
    [setSp]
  );

  const prevPage = useCallback(() => {
    commitPage((prev) => Math.max(1, prev - 1));
  }, [commitPage]);

  const nextPage = useCallback(() => {
    commitPage((prev) => prev + 1);
  }, [commitPage]);

  return {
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
  };
}
