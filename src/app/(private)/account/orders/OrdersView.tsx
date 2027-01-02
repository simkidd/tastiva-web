"use client";
import { useQuery } from "@tanstack/react-query";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { card } from "@/components/ui";
import { useSession } from "@/lib/auth";
import { listOrders } from "@/lib/orders";
import { naira } from "@/lib/pricing";
import { progress, type TrackedOrder } from "@/lib/tracking";

export function OrdersView() {
  const email = useSession((s) => s.user?.email ?? "");
  const q = useQuery<TrackedOrder[]>({
    queryKey: ["orders", email],
    queryFn: () => listOrders(email),
  });

  if (q.isPending)
    return (
      <p role="status" className={`${card} py-14 text-center font-bold`}>
        Loading your orders…
      </p>
    );
  if (q.isError)
    return (
      <div role="alert" className={`${card} py-10 text-center`}>
        <h2 className="text-3xl">Your orders didn’t load</h2>
        <p className="mt-2.5">Check your connection, then try again.</p>
        <button
          type="button"
          className="btn mt-5 bg-cocoa text-white"
          onClick={() => q.refetch()}
        >
          Try again
        </button>
      </div>
    );
  if (!q.data.length)
    return (
      <div className={`${card} py-14 text-center`}>
        <h2 className="text-4xl">No orders yet</h2>
        <p className="mt-2.5">When you place one, it will appear here.</p>
        <Link href="/shop" className="btn mt-5 bg-berry text-white">
          See the menu
        </Link>
      </div>
    );

  return (
    <ul className="grid gap-3">
      {q.data.map((o) => {
        const { title, cancelled, finished, unpaid } = progress(o);
        return (
          <li key={o.number}>
            <Link
              href={`/account/orders/${o.number}`}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 rounded-[20px] border border-[#ECE8EA] bg-white p-4 hover:bg-stone sm:px-5"
            >
              <span className="min-w-0">
                <b className="block font-display text-2xl font-bold wrap-anywhere">
                  {o.number}
                </b>
                <span className="block text-sm">
                  {new Date(o.createdAt).toLocaleDateString("en-NG", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                  , <b className="tabular-nums">{naira(o.total)}</b>
                </span>
                <span
                  className={`mt-2 inline-block rounded-full px-3 py-1 text-sm font-bold ${cancelled ? "bg-blush" : unpaid ? "bg-[#FFE7A3]" : finished ? "bg-stone" : "bg-[#DDF0C8]"}`}
                >
                  {unpaid ? "Not paid yet" : title}
                </span>
              </span>
              <ChevronRight aria-hidden="true" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
