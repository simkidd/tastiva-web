import type { AdminOrder, OrderCounts, OrderFilter } from "@/lib/admin";
import { shortDate } from "@/lib/shop-rules";

/** The tabs on the Orders page. The dashboard links to them by `id`. */
export const orderTabs: ({ id: string; label: string } & Pick<
  OrderFilter,
  "states" | "refundDue"
>)[] = [
  { id: "all", label: "All" },
  { id: "new", label: "To confirm", states: ["PENDING"] },
  { id: "kitchen", label: "In progress", states: ["CONFIRMED", "PREPARING"] },
  { id: "ready", label: "Ready", states: ["READY"] },
  { id: "out", label: "Out for delivery", states: ["OUT_FOR_DELIVERY"] },
  { id: "refund", label: "Refund due", refundDue: true },
  { id: "done", label: "Completed", states: ["COMPLETED"] },
  { id: "cancelled", label: "Cancelled", states: ["CANCELLED"] },
];

export const countIn = (
  { states, refundDue }: (typeof orderTabs)[number],
  counts: OrderCounts,
) =>
  refundDue
    ? counts.refundsDue
    : states
      ? states.reduce((n, s) => n + (counts.statuses[s] ?? 0), 0)
      : counts.total;

/** "Delivery", with the date it is for when we know it. */
export const method = (o: AdminOrder) =>
  `${o.customer.delivery === "pickup" ? "Pickup" : "Delivery"}${o.day ? ` ${shortDate(o.day)}` : ""}`;

export const placed = (o: AdminOrder) =>
  new Date(o.createdAt).toLocaleString("en-NG", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
