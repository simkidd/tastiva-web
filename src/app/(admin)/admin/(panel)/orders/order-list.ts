import type { AdminOrder } from "@/lib/admin";

/** The status tabs on the Orders page. The dashboard links to them by `id`. */
export const orderTabs: { id: string; label: string; states?: string[] }[] = [
  { id: "all", label: "All" },
  { id: "new", label: "To confirm", states: ["PENDING"] },
  { id: "kitchen", label: "In progress", states: ["CONFIRMED", "PREPARING"] },
  { id: "ready", label: "Ready", states: ["READY"] },
  { id: "out", label: "Out for delivery", states: ["OUT_FOR_DELIVERY"] },
  { id: "done", label: "Completed", states: ["COMPLETED"] },
  { id: "cancelled", label: "Cancelled", states: ["CANCELLED"] },
];

export const inTab = (id: string, o: AdminOrder) =>
  orderTabs.find((t) => t.id === id)?.states?.includes(o.state) ?? true;

export const placed = (o: AdminOrder) =>
  new Date(o.createdAt).toLocaleString("en-NG", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
