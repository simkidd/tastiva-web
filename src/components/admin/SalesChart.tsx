import type { SalesDay } from "@/lib/admin";
import { naira } from "@/lib/pricing";

const compact = (n: number) =>
  `₦${n.toLocaleString("en-NG", n < 10_000 ? {} : { notation: "compact", maximumFractionDigits: 1 })}`;
const day = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Date(`${date}T12:00:00Z`).toLocaleDateString("en-NG", {
    timeZone: "UTC",
    ...options,
  });
const full = (date: string) =>
  day(date, { weekday: "long", day: "numeric", month: "long" });
const orders = (n: number) => `${n} ${n === 1 ? "order" : "orders"}`;

/** A round axis step, so two steps cover the highest day. */
const stepFor = (max: number) => {
  const size = 10 ** Math.floor(Math.log10(max / 2));
  return size * [1, 2, 2.5, 5, 10].find((n) => n * size * 2 >= max)!;
};

/** Sales per day as columns. The last day is today. Every value is also in the table below. */
export function SalesChart({ days }: { days: SalesDay[] }) {
  const max = Math.max(...days.map((d) => d.sales));
  if (!max)
    return (
      <p className="rounded-xl bg-stone p-4 text-sm text-cocoa/70">
        No sales in the last {days.length} days.
      </p>
    );
  const step = stepFor(max);
  const top = step * 2;
  const name = (d: SalesDay, i: number) =>
    i === days.length - 1 ? "Today" : day(d.date, { weekday: "short" });

  return (
    <figure>
      <figcaption className="sr-only">
        Sales for each of the last {days.length} days
      </figcaption>
      <div className="flex gap-3">
        <div className="relative h-44 w-11 shrink-0 text-right text-xs text-cocoa/70 tabular-nums">
          {[top, step, 0].map((n) => (
            <span
              key={n}
              className="absolute right-0 translate-y-1/2 leading-none"
              style={{ bottom: `${(n / top) * 100}%` }}
            >
              {compact(n)}
            </span>
          ))}
        </div>
        <div className="relative h-44 min-w-0 flex-1">
          {[top, step, 0].map((n) => (
            <div
              key={n}
              className="absolute inset-x-0 h-px bg-cocoa/10"
              style={{ bottom: `${(n / top) * 100}%` }}
            />
          ))}
          <ul className="absolute inset-0 flex">
            {days.map((d, i) => (
              <li
                key={d.date}
                tabIndex={0}
                aria-label={`${full(d.date)}: ${naira(d.sales)}, ${orders(d.orders)}`}
                className="group relative flex flex-1 items-end justify-center rounded-md"
              >
                <div
                  className="w-6 max-w-[60%] rounded-t bg-pink transition-opacity group-hover:opacity-80 group-focus-visible:opacity-80"
                  style={{ height: `${(d.sales / top) * 100}%` }}
                />
                <div
                  aria-hidden
                  className={`pointer-events-none absolute z-10 mb-2 hidden rounded-lg bg-cocoa px-3 py-2 text-xs whitespace-nowrap text-white shadow-md group-hover:block group-focus:block ${i < 2 ? "left-0" : i > days.length - 3 ? "right-0" : "left-1/2 -translate-x-1/2"}`}
                  style={{ bottom: `${Math.min((d.sales / top) * 100, 70)}%` }}
                >
                  <b className="block text-sm">{naira(d.sales)}</b>
                  <span className="text-white/80">
                    {day(d.date, { day: "numeric", month: "short" })} ·{" "}
                    {orders(d.orders)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div
        aria-hidden
        className="mt-2 flex pl-14 text-center text-xs text-cocoa/70"
      >
        {days.map((d, i) => (
          <span
            key={d.date}
            className={`flex-1 ${i === days.length - 1 ? "font-bold text-cocoa" : ""}`}
          >
            {name(d, i)}
          </span>
        ))}
      </div>
      <details className="mt-4 text-sm">
        <summary className="w-fit cursor-pointer font-bold text-cocoa/70 hover:text-cocoa">
          Show as a table
        </summary>
        <table className="mt-2 w-full text-left">
          <thead>
            <tr className="text-xs text-cocoa/70">
              <th scope="col" className="py-2">
                Day
              </th>
              <th scope="col" className="py-2 text-right">
                Orders
              </th>
              <th scope="col" className="py-2 text-right">
                Sales
              </th>
            </tr>
          </thead>
          <tbody>
            {[...days].reverse().map((d) => (
              <tr key={d.date} className="border-t border-cocoa/10">
                <td className="py-2">{full(d.date)}</td>
                <td className="py-2 text-right tabular-nums">{d.orders}</td>
                <td className="py-2 text-right font-bold tabular-nums">
                  {naira(d.sales)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
