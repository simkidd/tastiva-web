"use client";
import Link from "next/link";
import { useState } from "react";
import { ChevronLeft, ChevronRight, type LucideIcon } from "lucide-react";

export type Column<T> = {
  key: string;
  header: string;
  cell: (row: T) => React.ReactNode;
  align?: "right";
  /** Extra classes for the cell and its heading, such as "max-lg:hidden". */
  className?: string;
};

const PAGE = 20;
const target =
  "block cursor-pointer text-left font-bold after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:-outline-offset-3 focus-visible:after:outline-grape";
const pageButton =
  "grid size-9 cursor-pointer place-items-center rounded-lg border border-cocoa/15 hover:bg-stone disabled:pointer-events-none disabled:opacity-40";

const action =
  "grid size-9 cursor-pointer place-items-center rounded-lg border border-cocoa/15 bg-white text-cocoa/80 hover:border-cocoa hover:text-cocoa";

/** An icon button for a row. `label` should name the row too, such as "Edit Zobo cooler". */
export function RowAction({
  label,
  icon: Icon,
  href,
  onClick,
}: {
  label: string;
  icon: LucideIcon;
  href?: string;
  onClick?: () => void;
}) {
  const inside = <Icon className="size-4" aria-hidden />;
  return href ? (
    <Link href={href} aria-label={label} title={label} className={action}>
      {inside}
    </Link>
  ) : (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={action}
    >
      {inside}
    </button>
  );
}

/**
 * A list as a table on wide screens and stacked rows on phones. The first column names the row;
 * with `onOpen` or `href`, a click anywhere on the row opens it.
 * Give it a `key` made from the active filters so a new filter starts on page one.
 */
export function DataTable<T>({
  label,
  rows,
  columns,
  rowKey,
  mobile,
  onOpen,
  href,
  actions,
  selected,
  pending,
  error,
  empty,
  pager,
}: {
  label: string;
  rows: T[];
  columns: Column<T>[];
  rowKey: (row: T) => string;
  /** What a phone shows under the first column. */
  mobile: (row: T) => React.ReactNode;
  /** Opens the row over the list, such as in a side panel. */
  onOpen?: (row: T) => void;
  /** Opens the row on its own page. */
  href?: (row: T) => string;
  /** Buttons at the end of each row, usually made with `RowAction`. */
  actions?: (row: T) => React.ReactNode;
  selected?: string | null;
  pending?: boolean;
  error?: Error | null;
  empty: string;
  /** For lists the API sends one page at a time. Pages count from 1. */
  pager?: {
    page: number;
    size: number;
    total: number;
    onPage: (page: number) => void;
  };
}) {
  const [local, setLocal] = useState(0);
  const size = pager?.size ?? PAGE;
  const total = pager?.total ?? rows.length;
  const last = Math.max(0, Math.ceil(total / size) - 1);
  const current = Math.min(pager ? pager.page - 1 : local, last);
  const setPage = (n: number) => (pager ? pager.onPage(n + 1) : setLocal(n));
  const shown = pager ? rows : rows.slice(current * size, (current + 1) * size);
  const frame =
    "overflow-hidden rounded-2xl border border-cocoa/10 bg-white shadow-xs";

  if (pending)
    return (
      <div role="status" aria-label={`Loading ${label}`} className={frame}>
        {Array.from({ length: 6 }, (_, i) => (
          <div
            key={i}
            className="flex animate-pulse gap-6 border-b border-cocoa/10 p-4 last:border-0"
          >
            <div className="h-5 w-32 rounded-md bg-cocoa/10" />
            <div className="h-5 flex-1 rounded-md bg-cocoa/5" />
            <div className="h-5 w-20 rounded-md bg-cocoa/10" />
          </div>
        ))}
      </div>
    );

  if (error || !rows.length)
    return (
      <p
        role={error ? "alert" : "status"}
        className={`${frame} px-5 py-14 text-center text-sm font-bold ${error ? "text-pink" : "text-cocoa/65"}`}
      >
        {error?.message ?? empty}
      </p>
    );

  // The button or link stretches over its whole row, so the row is one target for mouse and keyboard.
  const name = (row: T) =>
    onOpen ? (
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => onOpen(row)}
        className={target}
      >
        {columns[0].cell(row)}
      </button>
    ) : href ? (
      <Link href={href(row)} className={target}>
        {columns[0].cell(row)}
      </Link>
    ) : (
      <span className="font-bold">{columns[0].cell(row)}</span>
    );
  const tint = (row: T) =>
    selected === rowKey(row)
      ? "bg-stone"
      : onOpen || href
        ? "transition-colors hover:bg-stone/70"
        : "";

  return (
    <div className={frame}>
      <table className="w-full text-sm max-md:hidden">
        <caption className="sr-only">{label}</caption>
        <thead>
          <tr className="border-b border-cocoa/10 text-left text-xs text-cocoa/65">
            {columns.map((c) => (
              <th
                key={c.key}
                scope="col"
                className={`px-4 py-3 font-bold whitespace-nowrap ${c.align === "right" ? "text-right" : ""} ${c.className ?? ""}`}
              >
                {c.header}
              </th>
            ))}
            {actions && (
              <th scope="col" className="px-4 py-3 text-right font-bold">
                Actions
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {shown.map((row) => (
            <tr
              key={rowKey(row)}
              className={`relative border-b border-cocoa/10 last:border-0 ${tint(row)}`}
            >
              {columns.map((c, i) => (
                <td
                  key={c.key}
                  className={`px-4 py-3.5 ${c.align === "right" ? "text-right" : ""} ${c.className ?? ""}`}
                >
                  {i ? c.cell(row) : name(row)}
                </td>
              ))}
              {actions && (
                <td className="px-4 py-3.5">
                  {/* Above the stretched row link, so these get their own clicks. */}
                  <div className="relative z-10 ml-auto flex w-fit gap-1.5">
                    {actions(row)}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>

      <ul aria-label={label} className="text-sm md:hidden">
        {shown.map((row) => (
          <li
            key={rowKey(row)}
            className={`relative space-y-1.5 border-b border-cocoa/10 p-4 last:border-0 ${tint(row)}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">{name(row)}</div>
              {actions && (
                <div className="relative z-10 flex shrink-0 gap-1.5">
                  {actions(row)}
                </div>
              )}
            </div>
            {mobile(row)}
          </li>
        ))}
      </ul>

      {last > 0 && (
        <div className="flex items-center justify-between gap-3 border-t border-cocoa/10 px-4 py-3 text-sm">
          <p role="status" className="text-cocoa/70">
            {current * size + 1}–{current * size + shown.length} of {total}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              aria-label="Previous page"
              disabled={!current}
              onClick={() => setPage(current - 1)}
              className={pageButton}
            >
              <ChevronLeft className="size-4" aria-hidden />
            </button>
            <button
              type="button"
              aria-label="Next page"
              disabled={current === last}
              onClick={() => setPage(current + 1)}
              className={pageButton}
            >
              <ChevronRight className="size-4" aria-hidden />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
