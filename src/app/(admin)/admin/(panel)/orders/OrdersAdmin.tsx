"use client";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import {
  adminOrder,
  orderCounts,
  orderPage,
  type AdminOrder,
} from "@/lib/admin";
import { naira } from "@/lib/pricing";
import { usePages, useSettled } from "@/hooks/usePages";
import { AdminHead } from "@/components/admin/AdminHead";
import { DataTable, type Column } from "@/components/admin/DataTable";
import { FilterTabs } from "@/components/admin/FilterTabs";
import { input } from "@/components/ui";
import { OrderPanel } from "./OrderPanel";
import { OrderStatus, RefundDue } from "./OrderStatus";
import { countIn, orderTabs, placed } from "./order-list";

const items = (o: AdminOrder) => {
  const n = o.lines.reduce((sum, l) => sum + l.qty, 0);
  return `${n} ${n === 1 ? "item" : "items"}`;
};
const method = (o: AdminOrder) =>
  o.customer.delivery === "pickup" ? "Pickup" : "Delivery";
const payment = (o: AdminOrder) =>
  o.refundedAt
    ? "Refunded"
    : o.paid === undefined
      ? ""
      : o.paid
        ? "Paid"
        : "Not paid";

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
    cell: (o) => (
      <span className="flex flex-wrap gap-1.5">
        <OrderStatus state={o.state} />
        {o.refundDue && <RefundDue />}
      </span>
    ),
  },
  {
    key: "total",
    header: "Total",
    align: "right",
    cell: (o) => <b className="tabular-nums">{naira(o.total)}</b>,
  },
];

export function OrdersAdmin() {
  const params = useSearchParams();
  const [q, setQ] = useState("");
  const [tabId, setTabId] = useState(params.get("tab"));
  const [open, setOpen] = useState(params.get("order"));
  const tab = orderTabs.find((t) => t.id === tabId) ?? orderTabs[0];
  const search = useSettled(q.trim());

  // Every key starts with "admin-orders", so one refresh after a change covers them all.
  const { list, rows, pager } = usePages<AdminOrder>(
    ["admin-orders", "page", tab.id, search],
    (page, limit) =>
      orderPage(
        { q: search, states: tab.states, refundDue: tab.refundDue },
        page,
        limit,
      ),
  );
  const counts = useQuery({
    queryKey: ["admin-orders", "counts", search],
    queryFn: () => orderCounts(search),
    placeholderData: keepPreviousData,
  });
  // Loaded by itself: a link can open any order, and a status change can move it out of the tab.
  const one = useQuery({
    queryKey: ["admin-orders", "one", open],
    queryFn: () => adminOrder(open!),
    enabled: !!open,
    retry: false,
    placeholderData: () => rows.find((o) => o.number === open),
  });

  return (
    <>
      <AdminHead
        title="Orders"
        note="Customers are emailed when a status changes."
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
        value={tab.id}
        onChange={(id) => {
          setTabId(id);
          window.history.replaceState(
            null,
            "",
            id === "all" ? "/admin/orders" : `/admin/orders?tab=${id}`,
          );
        }}
        tabs={orderTabs.map((t) => ({
          id: t.id,
          label: t.label,
          count: counts.data && countIn(t, counts.data),
        }))}
      />
      {one.error && (
        <p role="alert" className="text-sm font-bold text-pink">
          {one.error.message}
        </p>
      )}
      <DataTable
        label="Orders"
        rows={rows}
        columns={columns}
        rowKey={(o) => o.number}
        onOpen={(o) => setOpen(o.number)}
        selected={open}
        pending={list.isPending}
        error={list.data ? null : list.error}
        empty={
          tab.refundDue && !search
            ? "No refunds are due."
            : search || tab.id !== "all"
              ? "No orders match."
              : "No orders yet."
        }
        pager={pager}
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
              <span className="flex flex-wrap justify-end gap-1.5">
                <OrderStatus state={o.state} />
                {o.refundDue && <RefundDue />}
              </span>
            </div>
          </>
        )}
      />
      {open && one.data && (
        <OrderPanel
          key={one.data.number}
          order={one.data}
          onClose={() => setOpen(null)}
        />
      )}
    </>
  );
}
