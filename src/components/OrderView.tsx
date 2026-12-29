"use client";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { findOrder, statuses } from "@/lib/orders";
import { naira } from "@/lib/pricing";
import { card } from "./ui";

export function OrderView({ number }: { number: string }) {
  const q = useQuery({ queryKey: ["order", number], queryFn: () => findOrder(number) });

  if (q.isPending) {
    return (
      <div className={`${card} py-10 text-center`}>
        <p className="text-sm font-bold text-cocoa/60">Looking for your order…</p>
      </div>
    );
  }

  if (!q.data) {
    return (
      <div className={`${card} space-y-3 text-center`}>
        <h2 className="text-2xl">Order not found</h2>
        <p className="text-sm text-cocoa/70">
          We couldn’t find <b>{number}</b> on this device. Double-check the order number.
        </p>
        <Link href="/shop" className="btn bg-pink text-white hover:bg-pink/90">
          Back to shop
        </Link>
      </div>
    );
  }

  const o = q.data;
  const isPickup = o.customer.delivery === "pickup";

  return (
    <div className="drop-shadow-xs">
      <div className="ticket-top-cut flex flex-wrap items-center justify-between gap-3 rounded-t-3xl bg-white p-5 sm:p-6">
        <div>
          <p className="text-xs font-bold tracking-wider text-cocoa/55 uppercase">Order number</p>
          <h2 className="text-3xl">{o.number}</h2>
        </div>
        <span className="rounded-full bg-[#DDF0C8] px-3.5 py-1.5 text-xs font-bold text-leaf uppercase">
          {isPickup ? "Counter pickup" : "Delivery"}
        </span>
      </div>

      <ol className="ticket-mid-cut space-y-3 border-t-2 border-dashed border-cocoa/15 bg-white p-5 sm:p-6">
        {statuses.map((s, i) => {
          const done = i <= o.status;
          const current = i === o.status;
          const label =
            isPickup && i === 2
              ? "Ready for pickup"
              : isPickup && i === 3
                ? "Collected"
                : s;
          return (
            <li
              key={s}
              aria-current={current ? "step" : undefined}
              className={`flex items-center gap-3.5 rounded-2xl p-3 transition-colors ${
                current ? "bg-mango/25 font-bold" : done ? "bg-stone" : "opacity-55"
              }`}
            >
              <span
                className={`grid size-9 shrink-0 place-items-center rounded-full text-sm font-bold ${
                  done ? "bg-mango text-cocoa" : "bg-cocoa/10 text-cocoa/60"
                }`}
              >
                {done ? "✓" : i + 1}
              </span>
              <span className="text-sm sm:text-base">{label}</span>
            </li>
          );
        })}
      </ol>

      <div className="ticket-bottom-cut space-y-4 rounded-b-3xl border-t-2 border-dashed border-cocoa/15 bg-white p-5 sm:p-6">
        <div className="space-y-2">
          <p className="text-xs font-bold tracking-wider text-cocoa/55 uppercase">Items</p>
          <ul className="space-y-1.5 text-sm">
            {o.lines.map((l) => (
              <li key={l.key} className="flex justify-between gap-3">
                <span>
                  <b>{l.qty} ×</b> {l.name}{" "}
                  {l.options && <span className="text-cocoa/60">({l.options})</span>}
                </span>
                <b className="shrink-0">{naira(l.unitPrice * l.qty)}</b>
              </li>
            ))}
          </ul>
        </div>

        <p className="flex items-baseline justify-between border-t-2 border-cocoa pt-4 font-display text-3xl">
          <span>Total</span>
          <span className="text-pink">{naira(o.total)}</span>
        </p>
      </div>
    </div>
  );
}
