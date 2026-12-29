import type { SalesDay } from "./admin";

/** One column in the sales chart. */
export type SalesPoint = {
  label: string;
  title: string;
  orders: number;
  sales: number;
};

const DAY = 86_400_000;
const at = (date: string) => Date.parse(`${date}T00:00:00Z`);
const text = (ms: number, options: Intl.DateTimeFormatOptions) =>
  new Date(ms).toLocaleDateString("en-NG", { timeZone: "UTC", ...options });
const short = (ms: number) => text(ms, { day: "numeric", month: "short" });

/** Days from one date to another, counting both. */
export const daysBetween = (from: string, to: string) =>
  Math.round((at(to) - at(from)) / DAY) + 1;

/**
 * Turns the report into evenly spaced columns, filling in days without sales.
 * Up to a month shows days, up to half a year shows weeks, and longer shows months.
 */
export function salesPoints(
  rows: SalesDay[],
  from: string,
  to: string,
): { unit: "day" | "week" | "month"; points: SalesPoint[] } {
  const count = daysBetween(from, to);
  const unit = count <= 31 ? "day" : count <= 184 ? "week" : "month";
  const found = new Map(rows.map((r) => [r.date, r]));
  const groups = new Map<
    string,
    { first: number; last: number } & SalesPoint
  >();
  for (let i = 0; i < count; i++) {
    const ms = at(from) + i * DAY;
    const date = new Date(ms).toISOString().slice(0, 10);
    const key =
      unit === "day"
        ? date
        : unit === "week"
          ? String(Math.floor(i / 7))
          : date.slice(0, 7);
    const g = groups.get(key) ?? {
      first: ms,
      last: ms,
      label: "",
      title: "",
      orders: 0,
      sales: 0,
    };
    g.last = ms;
    g.orders += found.get(date)?.orders ?? 0;
    g.sales += found.get(date)?.sales ?? 0;
    groups.set(key, g);
  }
  return {
    unit,
    points: [...groups.values()].map(({ first, last, orders, sales }) => ({
      orders,
      sales,
      label:
        unit === "month"
          ? text(first, { month: "short" })
          : count <= 7
            ? text(first, { weekday: "short" })
            : short(first),
      title:
        first === last
          ? text(first, { weekday: "short", day: "numeric", month: "short" })
          : `${short(first)} to ${short(last)}`,
    })),
  };
}
