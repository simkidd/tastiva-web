"use client";
import { ChevronLeft, ChevronRight } from "lucide-react";

export const PAGE_SIZES = [10, 20, 50];

const button =
  "grid h-9 min-w-9 cursor-pointer place-items-center rounded-lg border px-2 tabular-nums";
const plain = "border-cocoa/15 bg-white hover:border-cocoa hover:bg-stone";
const off = "disabled:pointer-events-none disabled:opacity-40";

/** The first, last and nearby pages. 0 stands for a gap, and never hides just one page. */
export function pageList(page: number, last: number): number[] {
  if (last <= 7) return Array.from({ length: last }, (_, i) => i + 1);
  if (page <= 4) return [1, 2, 3, 4, 5, 0, last];
  if (page >= last - 3)
    return [1, 0, last - 4, last - 3, last - 2, last - 1, last];
  return [1, 0, page - 1, page, page + 1, 0, last];
}

/** Page numbers and rows per page for a list. Pages count from 1. */
export function Pagination({
  label,
  page,
  size,
  total,
  onPage,
  onSize,
}: {
  /** What is listed, such as "Orders". */
  label: string;
  page: number;
  size: number;
  total: number;
  onPage: (page: number) => void;
  onSize: (size: number) => void;
}) {
  const last = Math.max(1, Math.ceil(total / size));
  const from = (page - 1) * size + 1;

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 text-sm">
      <div className="flex flex-1 flex-wrap items-center justify-between gap-x-6 gap-y-2 sm:justify-start">
        <p role="status" className="text-cocoa/70 tabular-nums">
          {from.toLocaleString("en-NG")}–
          {Math.min(from + size - 1, total).toLocaleString("en-NG")} of{" "}
          {total.toLocaleString("en-NG")}
        </p>
        <label className="flex items-center gap-2 text-cocoa/70">
          Rows per page
          <select
            value={size}
            onChange={(e) => onSize(Number(e.target.value))}
            className="h-9 cursor-pointer rounded-lg border border-cocoa/15 bg-white px-2 font-bold text-cocoa hover:border-cocoa"
          >
            {PAGE_SIZES.map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
      </div>
      {last > 1 && (
        <nav aria-label={`${label} pages`} className="max-sm:w-full">
          <ul className="flex items-center gap-1.5 max-sm:justify-between">
            <li>
              <button
                type="button"
                aria-label="Previous page"
                disabled={page === 1}
                onClick={() => onPage(page - 1)}
                className={`${button} ${plain} ${off}`}
              >
                <ChevronLeft className="size-4" aria-hidden />
              </button>
            </li>
            <li className="font-bold sm:hidden">
              Page {page} of {last}
            </li>
            {pageList(page, last).map((n, i) => (
              <li key={n || `gap-${i}`} className="max-sm:hidden">
                {n ? (
                  <button
                    type="button"
                    aria-label={`Page ${n}`}
                    aria-current={n === page ? "page" : undefined}
                    onClick={() => n !== page && onPage(n)}
                    className={`${button} font-bold ${n === page ? "border-cocoa bg-cocoa text-white" : plain}`}
                  >
                    {n}
                  </button>
                ) : (
                  <span className="grid w-6 place-items-center text-cocoa/60">
                    …
                  </span>
                )}
              </li>
            ))}
            <li>
              <button
                type="button"
                aria-label="Next page"
                disabled={page === last}
                onClick={() => onPage(page + 1)}
                className={`${button} ${plain} ${off}`}
              >
                <ChevronRight className="size-4" aria-hidden />
              </button>
            </li>
          </ul>
        </nav>
      )}
    </div>
  );
}
