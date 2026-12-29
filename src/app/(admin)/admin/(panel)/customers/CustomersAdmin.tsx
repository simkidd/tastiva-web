"use client";
import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { customers, type Customer } from "@/lib/admin";
import { AdminHead } from "@/components/admin/AdminHead";
import { DataTable, type Column } from "@/components/admin/DataTable";
import { input } from "@/components/ui";
import { CustomerPanel } from "./CustomerPanel";

const joined = (c: Customer) =>
  new Date(c.createdAt).toLocaleDateString("en-NG", { dateStyle: "medium" });

const columns: Column<Customer>[] = [
  { key: "name", header: "Name", cell: (c) => c.name },
  {
    key: "email",
    header: "Email",
    cell: (c) => <span className="break-all">{c.email}</span>,
  },
  {
    key: "joined",
    header: "Joined",
    cell: joined,
    className: "whitespace-nowrap",
  },
  {
    key: "orders",
    header: "Orders",
    align: "right",
    cell: (c) => <span className="tabular-nums">{c.orders}</span>,
  },
];

export function CustomersAdmin() {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<Customer | null>(null);
  const list = useQuery({
    queryKey: ["customers", q.trim()],
    queryFn: () => customers(q.trim()),
    placeholderData: keepPreviousData,
  });

  return (
    <>
      <AdminHead
        title="Customers"
        note="Registered accounts, newest first. Guest orders appear under Orders."
      >
        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-cocoa/60"
            aria-hidden
          />
          <input
            type="search"
            aria-label="Search customers"
            placeholder="Name or email"
            maxLength={80}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className={`${input} pl-10`}
          />
        </div>
      </AdminHead>
      <DataTable
        key={q}
        label="Customers"
        rows={list.data ?? []}
        columns={columns}
        rowKey={(c) => c.id}
        onOpen={setOpen}
        selected={open?.id}
        pending={list.isPending}
        error={list.data ? null : list.error}
        empty={q.trim() ? "No customers match." : "No customers yet."}
        mobile={(c) => (
          <div className="space-y-1.5">
            <p className="break-all text-cocoa/70">{c.email}</p>
            <p className="flex justify-between gap-3 text-cocoa/70">
              <span>Joined {joined(c)}</span>
              <b className="text-cocoa">
                {c.orders} {c.orders === 1 ? "order" : "orders"}
              </b>
            </p>
          </div>
        )}
      />
      {list.data?.length === 100 && (
        <p className="text-sm text-cocoa/70">
          Showing the newest 100 customers. Search to find others.
        </p>
      )}
      {open && (
        <CustomerPanel
          key={open.id}
          customer={open}
          joined={joined(open)}
          onClose={() => setOpen(null)}
        />
      )}
    </>
  );
}
