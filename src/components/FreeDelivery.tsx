"use client";
import { useQuery } from "@tanstack/react-query";
import { getCheckoutConfig } from "@/lib/orders";
import { naira } from "@/lib/pricing";

export const useCheckoutConfig = () =>
  useQuery({ queryKey: ["checkout-config"], queryFn: getCheckoutConfig });

/** How much more brings free standard delivery. Shows nothing if the shop has no such offer. */
export function FreeDelivery({ total }: { total: number }) {
  const standard = useCheckoutConfig().data?.delivery.find(
    (d) => d.id === "standard",
  );
  const from = standard?.fee && standard.freeFrom;
  if (!from) return null;

  return (
    <div className="rounded-2xl bg-[#DDF0C8] px-4.5 py-3.5 font-bold tabular-nums">
      <p>
        {total >= from
          ? "You have free standard delivery"
          : `Add ${naira(from - total)} more for free delivery`}
      </p>
      <div
        aria-hidden="true"
        className="mt-2.5 h-2.5 overflow-hidden rounded-full bg-white"
      >
        <div
          className="h-full rounded-full bg-leaf transition-[width] duration-300 motion-reduce:transition-none"
          style={{ width: `${Math.min(100, (total / from) * 100)}%` }}
        />
      </div>
    </div>
  );
}
