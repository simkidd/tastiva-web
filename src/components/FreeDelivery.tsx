"use client";
import { useEffect, useState } from "react";
import { getCheckoutConfig } from "@/lib/orders";
import { naira } from "@/lib/pricing";

/** How much more brings free standard delivery. Shows nothing if the shop has no such offer. */
export function FreeDelivery({ total }: { total: number }) {
  const [from, setFrom] = useState<number>();

  useEffect(() => {
    getCheckoutConfig().then(
      ({ delivery }) => {
        const standard = delivery.find((d) => d.id === "standard");
        if (standard?.fee) setFrom(standard.freeFrom);
      },
      () => undefined, // Checkout shows the fee either way.
    );
  }, []);

  if (!from) return null;
  return (
    <p className="rounded-xl bg-[#DDF0C8] px-3 py-2 text-sm font-bold tabular-nums">
      {total >= from
        ? "You get free standard delivery"
        : `${naira(from - total)} more for free delivery`}
    </p>
  );
}
