"use client";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Mail } from "lucide-react";
import { useAdminAccess } from "@/hooks/useAdminAccess";
import { orderPage, type Customer } from "@/lib/admin";
import { naira } from "@/lib/pricing";
import { SidePanel } from "@/components/admin/SidePanel";
import { OrderStatus } from "../orders/OrderStatus";
import { placed } from "../orders/order-list";

const SHOWN = 10;

export function CustomerPanel({
  customer: c,
  joined,
  onClose,
}: {
  customer: Customer;
  joined: string;
  onClose: () => void;
}) {
  const { can } = useAdminAccess();
  const orders = useQuery({
    queryKey: ["admin-orders", "customer", c.id],
    queryFn: () => orderPage({ customer: c }, 1, SHOWN),
    enabled: can("orders"),
  });
  const theirs = orders.data?.data;
  const total = orders.data?.meta?.total ?? 0;

  return (
    <SidePanel title={c.name} note={`Joined ${joined}`} onClose={onClose}>
      <div className="space-y-6 text-sm">
        <a
          href={`mailto:${c.email}`}
          className="flex w-fit gap-2.5 break-all hover:text-pink"
        >
          <Mail className="mt-0.5 size-4 shrink-0 text-cocoa/60" aria-hidden />
          {c.email}
        </a>
        <div>
          <p className="text-cocoa/70">Orders, not counting cancelled ones</p>
          <p className="mt-1 text-2xl font-bold">{c.orders}</p>
        </div>
        {can("orders") && (
          <section>
            <h3 className="font-sans text-sm font-bold tracking-normal normal-case">
              Recent orders
            </h3>
            {orders.error && !theirs ? (
              <p role="alert" className="mt-2 font-bold text-pink">
                {orders.error.message}
              </p>
            ) : !theirs ? (
              <p role="status" className="mt-2 text-cocoa/70">
                Loading…
              </p>
            ) : (
              <>
                {theirs.length > 0 && (
                  <ul className="mt-2 divide-y divide-cocoa/10 border-y border-cocoa/10">
                    {theirs.map((o) => (
                      <li key={o.number}>
                        <Link
                          href={`/admin/orders?order=${encodeURIComponent(o.number)}`}
                          className="flex items-center justify-between gap-3 py-3 hover:text-pink"
                        >
                          <span>
                            <b className="block">{o.number}</b>
                            <span className="text-xs text-cocoa/70">
                              {placed(o)} · {naira(o.total)}
                            </span>
                          </span>
                          <OrderStatus state={o.state} />
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
                <p className="mt-2 text-xs text-cocoa/70">
                  {total > SHOWN
                    ? `The latest ${SHOWN} of ${total} orders placed while signed in.`
                    : total
                      ? "Orders placed while signed in."
                      : "No orders placed while signed in."}
                </p>
              </>
            )}
          </section>
        )}
      </div>
    </SidePanel>
  );
}
