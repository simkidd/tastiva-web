"use client";
import { useEmptyPaidBag } from "@/components/OrderView";

/** Shows nothing. Empties the bag after a payment goes through. */
export function PaidBag({ order }: { order: string }) {
  useEmptyPaidBag(order);
  return null;
}
