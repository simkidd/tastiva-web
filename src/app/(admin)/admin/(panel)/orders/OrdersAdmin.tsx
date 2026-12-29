"use client";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { adminOrders, type AdminOrder } from "@/lib/admin";
import { naira } from "@/lib/pricing";
import { AdminHead } from "@/components/admin/AdminHead";
import { DataTable, type Column } from "@/components/admin/DataTable";
import { FilterTabs } from "@/components/admin/FilterTabs";
import { input } from "@/components/ui";
import { OrderPanel } from "./OrderPanel";
import { OrderStatus } from "./OrderStatus";

const tabs = [
  { id: "all", label: "All" },
  { id: "new", label: "To confirm", states: ["PENDING"] },
  { id: "kitchen", label: "In progress", states: ["CONFIRMED", "PREPARING"] },
  { id: "ready", label: "Ready", states: ["READY"] },
  { id: "out", label: "Out for delivery", states: ["OUT_FOR_DELIVERY"] },
  { id: "done", label: "Completed", states: ["COMPLETED"] },
  { id: "cancelled", label: "Cancelled", states: ["CANCELLED"] },
];
const inTab = (id: string, o: AdminOrder) =>
  tabs.find((t) => t.id === id)?.states?.includes(o.state) ?? true;

const placed = (o: AdminOrder) =>
  new Date(o.createdAt).toLocaleString("en-NG", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
const items = (o: AdminOrder) => {
  const n = o.lines.reduce((sum, l) => sum + l.qty, 0);
  return `${n} ${n === 1 ? "item" : "items"}`;
};
const method = (o: AdminOrder) =>
  o.customer.delivery === "pickup" ? "Pickup" : "Delivery";
const payment = (o: AdminOrder) =>
  o.paid === undefined ? "" : o.paid ? "Paid" : "Not paid";

const columns: Column<AdminOrder>[] = [
  {
    key: "number",
    header: "Order",
    cell: (o) => o.number,
    className: "whitespace-nowrap",
  },
  {
    key: "placed",
    header: "Placed",
    cell: placed,
    className: "whitespace-nowrap text-cocoa/70",
  },
  { key: "customer", header: "Customer", cell: (o) => o.customer.name },
  {
    key: "items",
    header: "Items",
    cell: items,
    className: "whitespace-nowrap max-xl:hidden",
  },
  {
    key: "method",
    header: "Method",
    cell: method,
    className: "max-xl:hidden",
  },
  {
    key: "payment",
    header: "Payment",
    cell: (o) => payment(o) || "–",
    className: "whitespace-nowrap max-lg:hidden",
  },
  {
    key: "status",
    header: "Status",
    cell: (o) => <OrderStatus state={o.state} />,
  },
  {
    key: "total",
    header: "Total",
    align: "right",
    cell: (o) => <b className="tabular-nums">{naira(o.total)}</b>,
  },
];

export function OrdersAdmin() {
  const [q, setQ] = useState("");
  const [tab, setTab] = useState("all");
  const [open, setOpen] = useState<string | null>(null);
  const orders = useQuery({ queryKey: ["admin-orders"], queryFn: adminOrders });

  // Search first, so each tab counts what it will show.
  const found = (orders.data ?? []).filter((o) =>
    `${o.number} ${o.customer.name} ${o.customer.phone}`
      .toLowerCase()
      .includes(q.trim().toLowerCase()),
  );
  const rows = found.filter((o) => inTab(tab, o));
  // Looked up in the full list: a status change can move the order out of the open tab.
  const current = orders.data?.find((o) => o.number === open);

  return (
    <>
      <AdminHead
        title="Orders"
        note="The latest 100 orders. Customers are emailed when a status changes."
      >
        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-cocoa/60"
            aria-hidden
          />
          <input
            type="search"
            aria-label="Search orders"
            placeholder="Number, name or phone"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className={`${input} pl-10`}
          />
        </div>
      </AdminHead>
      <FilterTabs
        label="Filter by status"
        value={tab}
        onChange={setTab}
        tabs={tabs.map(({ id, label }) => ({
          id,
          label,
          count: found.filter((o) => inTab(id, o)).length,
        }))}
      />
      <DataTable
        key={`${tab} ${q}`}
        label="Orders"
        rows={rows}
        columns={columns}
        rowKey={(o) => o.number}
        onOpen={(o) => setOpen(o.number)}
        selected={open}
        pending={orders.isPending}
        error={orders.data ? null : orders.error}
        empty={
          q.trim() || tab !== "all" ? "No orders match." : "No orders yet."
        }
        mobile={(o) => (
          <>
            <div className="flex justify-between gap-3">
              <span className="min-w-0 truncate">{o.customer.name}</span>
              <b className="tabular-nums">{naira(o.total)}</b>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-cocoa/70">
                {[placed(o), method(o), payment(o)].filter(Boolean).join(" · ")}
              </span>
              <OrderStatus state={o.state} />
            </div>
          </>
        )}
      />
      {current && (
        <OrderPanel
          key={current.number}
          order={current}
          onClose={() => setOpen(null)}
        />
      )}
    </>
  );
}
