"use client";
import { useEffect, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { PAGE_SIZES } from "@/components/admin/Pagination";
import type { Meta } from "@/lib/api";

export type Paged<T> = { data: T[]; meta?: Meta };

const KEY = "tastiva-admin-rows";

/** Rows per page, remembered in this browser for every admin list. */
export function usePageSize() {
  const [size, setSize] = useState(() => {
    try {
      const saved = Number(localStorage.getItem(KEY));
      return PAGE_SIZES.includes(saved) ? saved : 20;
    } catch {
      return 20;
    }
  });
  const save = (n: number) => {
    setSize(n);
    try {
      localStorage.setItem(KEY, String(n));
    } catch {
      // ignore storage errors
    }
  };
  return [size, save] as const;
}

/** The value once it has stopped changing, so a search isn't sent for every letter. */
export function useSettled(value: string, ms = 250) {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), ms);
    return () => clearTimeout(timer);
  }, [value, ms]);
  return settled;
}

/**
 * A list loaded one page at a time. Put every filter in `queryKey`: a new filter starts at page 1.
 * `pager` is for `DataTable`, and is empty when the list came whole.
 */
export function usePages<T>(
  queryKey: string[],
  load: (page: number, limit: number) => Promise<Paged<T>>,
) {
  const [page, setPage] = useState(1);
  const [size, setSize] = usePageSize();
  const filter = JSON.stringify(queryKey);
  const [seen, setSeen] = useState(filter);
  const list = useQuery({
    queryKey: [...queryKey, page, size],
    queryFn: () => load(page, size),
    placeholderData: keepPreviousData,
  });
  const meta = list.data?.meta;

  if (seen !== filter) {
    setSeen(filter);
    setPage(1);
  } else if (meta && !list.isPlaceholderData && page > meta.totalPages) {
    // The last row of the last page is gone, so step back to a page that exists.
    setPage(meta.totalPages);
  }

  return {
    list,
    rows: list.data?.data ?? [],
    pager: meta && {
      // From the loaded page, so the numbers never run ahead of the rows.
      page: meta.page,
      size: meta.limit,
      total: meta.total,
      onPage: (n: number) => {
        setPage(n);
        window.scrollTo({ top: 0 });
      },
      onSize: (n: number) => {
        setSize(n);
        setPage(1);
      },
    },
  };
}
