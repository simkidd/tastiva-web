"use client";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { listOrders } from "@/lib/orders";
import { naira } from "@/lib/pricing";
import { useSession } from "@/lib/auth";
import { card } from "@/components/ui";

export function OrdersView() {
  const email = useSession((s) => s.user?.email ?? "");
  const q = useQuery({ queryKey: ["orders", email], queryFn: () => listOrders(email) });

  if (q.isPending) {
    return (
      <div className={`${card} py-10 text-center`}>
        <p className="text-sm font-bold text-cocoa/60">Loading orders…</p>
      </div>
    );
  }

  if (q.isError) {
    return (
      <div className={`${card} space-y-3 text-center`}>
        <p className="text-sm font-bold">Orders didn’t load.</p>
        <button type="button" className="btn bg-cocoa text-white" onClick={() => q.refetch()}>
          Try again
        </button>
      </div>
    );
  }

  if (!q.data.length) {
    return (
      <div className={`${card} space-y-3 py-10 text-center`}>
        <h2 className="text-2xl">No orders yet</h2>
        <p className="text-sm text-cocoa/70">When you place an order, it will appear here.</p>
        <Link href="/shop" className="btn bg-pink text-white hover:bg-pink/90">
          Start shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {q.data.map((o) => (
        <Link
          key={o.number}
          href={`/account/orders/${o.number}`}
          className={`${card} flex items-center justify-between gap-4 transition-all hover:-translate-y-0.5 hover:shadow-md`}
        >
          <div>
            <p className="font-display text-2xl">{o.number}</p>
            <p className="text-xs text-cocoa/65">
              {new Date(o.createdAt).toLocaleDateString("en-NG", {
                year: "numeric",
                month: "short",
                day: "numeric",
              })}
            </p>
          </div>
          <div className="text-right">
            <p className="font-display text-xl text-pink">{naira(o.total)}</p>
            <span className="text-xs font-bold text-cocoa/60 underline underline-offset-4">
              View →
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}
