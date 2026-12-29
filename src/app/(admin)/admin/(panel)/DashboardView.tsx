"use client";
import { useQuery } from "@tanstack/react-query";
import { useAdminAccess } from "@/hooks/useAdminAccess";
import { adminOrders, lowStock } from "@/lib/admin";
import { naira } from "@/lib/pricing";
import { AdminHead, ListState } from "@/components/admin/AdminHead";
import { card } from "@/components/ui";

export function DashboardView() {
  const { can } = useAdminAccess();
  // Each role only loads what it may see, so nobody lands on a permission error.
  const orders = useQuery({
    queryKey: ["admin-orders"],
    queryFn: adminOrders,
    enabled: can("orders"),
  });
  const low = useQuery({
    queryKey: ["low-stock"],
    queryFn: lowStock,
    enabled: can("inventory"),
  });

  const all = orders.data ?? [];
  const done = all.filter((o) => o.state === "COMPLETED");
  const sales = done.reduce((n, o) => n + o.total, 0);
  const stats = [
    ["Completed sales", naira(sales), "bg-pink text-white"],
    ["Orders", String(all.length), "bg-white"],
    [
      "Waiting to confirm",
      String(all.filter((o) => o.state === "PENDING").length),
      "bg-mango",
    ],
    [
      "Average completed order",
      naira(done.length ? Math.round(sales / done.length) : 0),
      "bg-white",
    ],
  ];
  const sold = new Map<string, number>();
  for (const o of all)
    if (o.state !== "CANCELLED")
      for (const l of o.lines)
        sold.set(l.name, (sold.get(l.name) ?? 0) + l.qty);
  const top = [...sold].sort((a, b) => b[1] - a[1]).slice(0, 5);

  return (
    <>
      <AdminHead
        title="Dashboard"
        note={
          orders.data
            ? `Based on the latest ${all.length} orders.`
            : can("orders")
              ? undefined
              : "Choose a section from the menu."
        }
      />
      {can("orders") && (
        <ListState pending={orders.isPending} error={orders.error} />
      )}
      {orders.data && (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {stats.map(([label, value, tone]) => (
            <div
              key={label}
              className={`rounded-3xl border border-cocoa/10 p-4 shadow-xs sm:p-5 ${tone}`}
            >
              <p className="text-xs font-bold opacity-80">{label}</p>
              <p className="mt-1 font-display text-2xl font-bold sm:text-3xl">
                {value}
              </p>
            </div>
          ))}
        </div>
      )}
      <div className="grid items-start gap-4 lg:grid-cols-2">
        {orders.data && (
          <section className={`${card} space-y-3`}>
            <h2 className="text-2xl">Most ordered</h2>
            {!top.length && (
              <p className="text-sm text-cocoa/65">No orders yet.</p>
            )}
            {top.map(([name, n]) => (
              <div key={name}>
                <p className="flex justify-between gap-3 text-sm">
                  <span>{name}</span>
                  <b>{n}</b>
                </p>
                <div
                  className="mt-1 h-2 rounded-full bg-pink"
                  style={{ width: `${(n / top[0][1]) * 100}%` }}
                />
              </div>
            ))}
          </section>
        )}
        {can("inventory") && (
          <section className={`${card} space-y-2`}>
            <h2 className="text-2xl">Low stock</h2>
            {low.error ? (
              <p className="text-sm text-pink">{low.error.message}</p>
            ) : (
              low.data?.length === 0 && (
                <p className="text-sm text-cocoa/65">Nothing is running low.</p>
              )
            )}
            {low.data?.map((p) => (
              <p key={p.slug} className="flex justify-between gap-3 text-sm">
                <span>{p.name}</span>
                <b>{p.stock} left</b>
              </p>
            ))}
          </section>
        )}
      </div>
    </>
  );
}
