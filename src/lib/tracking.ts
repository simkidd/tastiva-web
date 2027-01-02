import type { Order } from "./orders";

/** An order as customers see it. The API sends the extra details, the preview doesn't. */
export type TrackedOrder = Order & {
  state?: string;
  paid?: boolean;
  discount?: number;
  fee?: number;
};

/** Where an order has got to, in words a customer would use. */
export function progress(
  o: Pick<TrackedOrder, "status" | "state" | "paid" | "customer">,
) {
  const pickup = o.customer.delivery === "pickup";
  const labels = pickup
    ? ["Order received", "Being prepared", "Ready to collect", "Collected"]
    : ["Order received", "Being prepared", "Out for delivery", "Delivered"];
  // The API counts READY as still being prepared, which is only right for a delivery.
  const step = pickup && o.state === "READY" ? 2 : o.status;
  const cancelled = step < 0;

  return {
    cancelled,
    /** Nothing more will happen to it. */
    finished: cancelled || step >= labels.length - 1,
    unpaid: o.state === "PENDING" && o.paid === false,
    title: cancelled ? "Cancelled" : labels[step],
    steps: labels.map((label, i) => ({
      label,
      done: i <= step,
      current: i === step,
    })),
  };
}

const KEY = "tastiva-paying";

/** Remembers which order the bag was for while the customer pays on Paystack. */
export const startPaying = (number: string) =>
  localStorage.setItem(KEY, number);

/** True once, when the order the bag was for has been paid. The bag can then be emptied. */
export function finishPaying(number: string) {
  if (localStorage.getItem(KEY) !== number) return false;
  localStorage.removeItem(KEY);
  return true;
}
