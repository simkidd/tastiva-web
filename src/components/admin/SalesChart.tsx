import { naira } from "@/lib/pricing";
import type { SalesPoint } from "@/lib/sales";

const compact = (n: number) =>
  `₦${n.toLocaleString("en-NG", n < 10_000 ? {} : { notation: "compact", maximumFractionDigits: 1 })}`;
const orders = (n: number) => `${n} ${n === 1 ? "order" : "orders"}`;

/** A round axis step, so two steps cover the highest column. */
const stepFor = (max: number) => {
  const size = 10 ** Math.floor(Math.log10(max / 2));
  return size * [1, 2, 2.5, 5, 10].find((n) => n * size * 2 >= max)!;
};

/** Sales as columns. Every value is also in the table below the chart. */
export function SalesChart({
  title,
  points,
}: {
  title: string;
  points: SalesPoint[];
}) {
  const max = Math.max(...points.map((p) => p.sales));
  if (!max)
    return (
      <p className="rounded-xl bg-stone p-4 text-sm text-cocoa/70">
        No sales in this period.
      </p>
    );
  const step = stepFor(max);
  const top = step * 2;
  const height = (n: number) => `${(n / top) * 100}%`;
  // Names as many columns as fit, counting back from the latest.
  const every = Math.ceil(points.length / 5);

  return (
    <figure>
      <figcaption className="sr-only">{title}</figcaption>
      <div className="flex gap-3">
        <div className="relative h-44 w-11 shrink-0 text-right text-xs text-cocoa/70 tabular-nums">
          {[top, step, 0].map((n) => (
            <span
              key={n}
              className="absolute right-0 translate-y-1/2 leading-none"
              style={{ bottom: height(n) }}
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
              style={{ bottom: height(n) }}
            />
          ))}
          <ul className="absolute inset-0 flex">
            {points.map((p, i) => {
              const place = (i + 0.5) / points.length;
              return (
                <li
                  key={p.title}
                  tabIndex={0}
                  aria-label={`${p.title}: ${naira(p.sales)}, ${orders(p.orders)}`}
                  className="group relative flex min-w-0 flex-1 items-end justify-center rounded-md"
                >
                  <div
                    className="w-6 max-w-[60%] rounded-t bg-pink transition-opacity group-hover:opacity-80 group-focus-visible:opacity-80"
                    style={{ height: height(p.sales) }}
                  />
                  <div
                    aria-hidden
                    className={`pointer-events-none absolute z-10 mb-2 hidden rounded-lg bg-cocoa px-3 py-2 text-xs whitespace-nowrap text-white shadow-md group-hover:block group-focus:block ${place < 0.3 ? "left-0" : place > 0.7 ? "right-0" : "left-1/2 -translate-x-1/2"}`}
                    style={{
                      bottom: `${Math.min((p.sales / top) * 100, 70)}%`,
                    }}
                  >
                    <b className="block text-sm">{naira(p.sales)}</b>
                    <span className="text-white/80">
                      {p.title} · {orders(p.orders)}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      <div aria-hidden className="mt-2 flex pl-14 text-xs text-cocoa/70">
        {points.map((p, i) => (
          <span key={p.title} className="flex min-w-0 flex-1 justify-center">
            <span className="whitespace-nowrap">
              {(points.length - 1 - i) % every ? "" : p.label}
            </span>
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
                When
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
            {[...points].reverse().map((p) => (
              <tr key={p.title} className="border-t border-cocoa/10">
                <td className="py-2">{p.title}</td>
                <td className="py-2 text-right tabular-nums">{p.orders}</td>
                <td className="py-2 text-right font-bold tabular-nums">
                  {naira(p.sales)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
