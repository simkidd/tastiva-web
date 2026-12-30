"use client";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ChevronRight } from "lucide-react";
import { useAdminAccess } from "@/hooks/useAdminAccess";
import {
  adminOrders,
  lagosDay,
  lowStock,
  orderCounts,
  salesReport,
} from "@/lib/admin";
import { naira } from "@/lib/pricing";
import { salesPoints } from "@/lib/sales";
import { AdminHead } from "@/components/admin/AdminHead";
import { SalesChart } from "@/components/admin/SalesChart";
import { StockLevel } from "@/components/admin/StockLevel";
import { card } from "@/components/ui";
import { OrderStatus } from "./orders/OrderStatus";
import { countIn, orderTabs, placed } from "./orders/order-list";

const DAYS = 7;

function Section({
  title,
  link,
  href,
  query,
  children,
}: {
  title: string;
  link: string;
  href: string;
  query: { isPending: boolean; data?: unknown; error: Error | null };
  children: React.ReactNode;
}) {
  return (
    <section className={`${card} space-y-4`}>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <h2 className="text-2xl">{title}</h2>
        <Link
          href={href}
          className="inline-flex min-h-9 items-center gap-1 text-sm font-bold text-cocoa/70 hover:text-pink"
        >
          {link}
          <ChevronRight className="size-4" aria-hidden />
        </Link>
      </div>
      {query.data !== undefined ? (
        children
      ) : query.isPending ? (
        <div
          role="status"
          aria-label={`Loading ${title}`}
          className="h-28 animate-pulse rounded-xl bg-cocoa/5"
        />
      ) : (
        <p role="alert" className="text-sm font-bold text-pink">
          {query.error?.message}
        </p>
      )}
    </section>
  );
}

export function DashboardView() {
  const { can } = useAdminAccess();
  // Each role only loads what it may see, so nobody lands on a permission error.
  const orders = useQuery({
    queryKey: ["admin-orders"],
    queryFn: adminOrders,
    enabled: can("orders"),
  });
  const counts = useQuery({
    queryKey: ["admin-orders", "counts", ""],
    queryFn: () => orderCounts(""),
    enabled: can("orders"),
  });
  const refunds = counts.data?.refundsDue ?? 0;
  const low = useQuery({
    queryKey: ["low-stock"],
    queryFn: lowStock,
    enabled: can("inventory"),
  });
  const from = lagosDay(DAYS - 1);
  const to = lagosDay(0);
  const report = useQuery({
    queryKey: ["sales", from, to],
    queryFn: () => salesReport(from, to),
    enabled: can("reports"),
  });

  // The report leaves out days without sales.
  const days = Array.from({ length: DAYS }, (_, i) => {
    const date = lagosDay(DAYS - 1 - i);
    return (
      report.data?.find((d) => d.date === date) ?? { date, orders: 0, sales: 0 }
    );
  });
  const [yesterday, today] = days.slice(-2);
  const week = {
    orders: days.reduce((n, d) => n + d.orders, 0),
    sales: days.reduce((n, d) => n + d.sales, 0),
  };

  const all = orders.data ?? [];
  const sold = new Map<string, number>();
  for (const o of all)
    if (o.state !== "CANCELLED")
      for (const l of o.lines)
        sold.set(l.name, (sold.get(l.name) ?? 0) + l.qty);
  const top = [...sold].sort((a, b) => b[1] - a[1]).slice(0, 5);
  const running = [...(low.data ?? [])].sort(
    (a, b) => (a.stock ?? 0) - (b.stock ?? 0),
  );

  return (
    <>
      <AdminHead
        title="Dashboard"
        note={
          can("orders") || can("inventory")
            ? new Date().toLocaleDateString("en-NG", {
                weekday: "long",
                day: "numeric",
                month: "long",
                timeZone: "Africa/Lagos",
              })
            : "Choose a section from the menu."
        }
      />

      {can("orders") && (
        <section aria-label="Orders that need action">
          <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {orderTabs
              .filter((t) => ["new", "kitchen", "ready", "out"].includes(t.id))
              .map((t) => {
                const n = counts.data ? countIn(t, counts.data) : 0;
                const urgent = t.id === "new" && n > 0;
                return (
                  <li key={t.id}>
                    <Link
                      href={`/admin/orders?tab=${t.id}`}
                      className={`flex h-full items-end justify-between gap-2 rounded-2xl border p-4 shadow-xs transition-colors sm:p-5 ${urgent ? "border-mango bg-mango hover:bg-mango/90" : "border-cocoa/10 bg-white hover:border-cocoa/40"}`}
                    >
                      <span>
                        <span className="block text-sm font-bold">
                          {t.label}
                        </span>
                        <span className="mt-1 block font-display text-3xl font-bold">
                          {counts.data ? n : "–"}
                        </span>
                      </span>
                      <ChevronRight
                        className="mb-1 size-5 shrink-0 opacity-60"
                        aria-hidden
                      />
                    </Link>
                  </li>
                );
              })}
          </ul>
          {refunds > 0 && (
            <Link
              href="/admin/orders?tab=refund"
              className="mt-3 flex items-center justify-between gap-3 rounded-2xl border border-pink/40 bg-white p-4 text-sm shadow-xs transition-colors hover:border-pink sm:px-5"
            >
              <span>
                <b className="block">
                  {refunds} {refunds === 1 ? "refund" : "refunds"} due
                </b>
                <span className="text-cocoa/70">
                  Paid orders that were cancelled.
                </span>
              </span>
              <ChevronRight
                className="size-5 shrink-0 opacity-60"
                aria-hidden
              />
            </Link>
          )}
        </section>
      )}

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
        {(can("reports") || can("orders")) && (
          <div className="min-w-0 space-y-5">
            {can("reports") && (
              <Section
                title="Sales"
                link="Sales report"
                href="/admin/reports"
                query={report}
              >
                <dl className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3">
                  {(
                    [
                      ["Today so far", today],
                      ["All of yesterday", yesterday],
                      [`Last ${DAYS} days`, week],
                    ] as const
                  ).map(([label, d]) => (
                    <div key={label}>
                      <dt className="text-sm text-cocoa/70">{label}</dt>
                      <dd>
                        <b className="block text-2xl">{naira(d.sales)}</b>
                        <span className="text-sm text-cocoa/70">
                          {d.orders} {d.orders === 1 ? "order" : "orders"}
                        </span>
                      </dd>
                    </div>
                  ))}
                </dl>
                <SalesChart
                  title={`Sales for each of the last ${DAYS} days`}
                  points={salesPoints(days, from, to).points}
                />
                <p className="text-xs text-cocoa/70">
                  Paid or completed orders, by the day they were placed.
                </p>
              </Section>
            )}
            {can("orders") && (
              <Section
                title="Recent orders"
                link="All orders"
                href="/admin/orders"
                query={orders}
              >
                {all.length ? (
                  <ul className="-mx-2">
                    {all.slice(0, 5).map((o) => (
                      <li key={o.number}>
                        <Link
                          href={`/admin/orders?order=${encodeURIComponent(o.number)}`}
                          className="flex items-center gap-3 rounded-xl px-2 py-2.5 text-sm hover:bg-stone"
                        >
                          <span className="min-w-0 flex-1">
                            <b className="block truncate">{o.customer.name}</b>
                            <span className="block text-xs text-cocoa/70">
                              {o.number} · {placed(o)}
                            </span>
                          </span>
                          <span className="flex shrink-0 flex-col items-end gap-1 sm:flex-row-reverse sm:items-center sm:gap-4">
                            <b className="tabular-nums sm:w-20 sm:text-right">
                              {naira(o.total)}
                            </b>
                            <OrderStatus state={o.state} />
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-cocoa/70">No orders yet.</p>
                )}
              </Section>
            )}
          </div>
        )}
        <div className="min-w-0 space-y-5">
          {can("inventory") && (
            <Section
              title="Low stock"
              link="Inventory"
              href="/admin/inventory"
              query={low}
            >
              {running.length ? (
                <ul className="space-y-2.5 text-sm">
                  {running.slice(0, 6).map((p) => (
                    <li key={p.slug} className="flex justify-between gap-3">
                      <span className="min-w-0">{p.name}</span>
                      <span className="shrink-0">
                        <StockLevel stock={p.stock} />
                      </span>
                    </li>
                  ))}
                  {running.length > 6 && (
                    <li className="text-cocoa/70">
                      and {running.length - 6} more
                    </li>
                  )}
                </ul>
              ) : (
                <p className="text-sm text-cocoa/70">Nothing is running low.</p>
              )}
            </Section>
          )}
          {can("orders") && can("products") && (
            <Section
              title="Most ordered"
              link="Products"
              href="/admin/products"
              query={orders}
            >
              {top.length ? (
                <>
                  <ol className="space-y-2.5 text-sm">
                    {top.map(([name, n]) => (
                      <li key={name} className="flex justify-between gap-3">
                        <span className="min-w-0">{name}</span>
                        <b className="tabular-nums">{n}</b>
                      </li>
                    ))}
                  </ol>
                  <p className="text-xs text-cocoa/70">
                    In the latest {all.length} orders.
                  </p>
                </>
              ) : (
                <p className="text-sm text-cocoa/70">No orders yet.</p>
              )}
            </Section>
          )}
        </div>
      </div>
    </>
  );
}
