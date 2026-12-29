"use client";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Pencil, Search } from "lucide-react";
import { categoryName, inventory, type StockItem } from "@/lib/admin";
import { AdminHead } from "@/components/admin/AdminHead";
import {
  DataTable,
  RowAction,
  type Column,
} from "@/components/admin/DataTable";
import { FilterTabs } from "@/components/admin/FilterTabs";
import { ProductName } from "@/components/admin/ProductName";
import { LOW_STOCK, StockLevel } from "@/components/admin/StockLevel";
import { input } from "@/components/ui";
import { StockPanel } from "./StockPanel";

const tabs = [
  { id: "all", label: "All", test: () => true },
  {
    id: "low",
    label: "Low",
    test: ({ stock }: StockItem) => !!stock && stock <= LOW_STOCK,
  },
  {
    id: "out",
    label: "Sold out",
    test: ({ stock }: StockItem) => stock === 0,
  },
  {
    id: "untracked",
    label: "Not tracked",
    test: ({ stock }: StockItem) => stock === null,
  },
];

const columns: Column<StockItem>[] = [
  {
    key: "name",
    header: "Product",
    cell: (p) => <ProductName name={p.name} image={p.image} />,
  },
  {
    key: "category",
    header: "Category",
    cell: (p) => categoryName(p.category),
  },
  {
    key: "shop",
    header: "In the shop",
    cell: (p) => (p.available ? "Available" : "Unavailable"),
    className: "max-lg:hidden",
  },
  {
    key: "stock",
    header: "Stock",
    align: "right",
    cell: (p) => <StockLevel stock={p.stock} />,
    className: "whitespace-nowrap tabular-nums",
  },
];

export function InventoryAdmin() {
  const [q, setQ] = useState("");
  const [tab, setTab] = useState(useSearchParams().get("tab") ?? "all");
  const [open, setOpen] = useState<string | null>(null);
  const items = useQuery({ queryKey: ["inventory"], queryFn: inventory });

  const found = (items.data ?? []).filter((p) =>
    p.name.toLowerCase().includes(q.trim().toLowerCase()),
  );
  const rows = found.filter((tabs.find((t) => t.id === tab) ?? tabs[0]).test);
  const current = items.data?.find((p) => p.slug === open);

  return (
    <>
      <AdminHead
        title="Inventory"
        note={`Low means ${LOW_STOCK} or fewer left. Products that are not tracked can always be ordered.`}
      >
        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-cocoa/60"
            aria-hidden
          />
          <input
            type="search"
            aria-label="Search inventory"
            placeholder="Search products"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className={`${input} pl-10`}
          />
        </div>
      </AdminHead>
      <FilterTabs
        label="Filter by stock"
        value={tab}
        onChange={setTab}
        tabs={tabs.map((t) => ({
          id: t.id,
          label: t.label,
          count: found.filter(t.test).length,
        }))}
      />
      <DataTable
        key={`${tab} ${q}`}
        label="Inventory"
        rows={rows}
        columns={columns}
        rowKey={(p) => p.slug}
        onOpen={(p) => setOpen(p.slug)}
        selected={open}
        actions={(p) => (
          <RowAction
            label={`Update stock of ${p.name}`}
            icon={Pencil}
            onClick={() => setOpen(p.slug)}
          />
        )}
        pending={items.isPending}
        error={items.data ? null : items.error}
        empty={
          q.trim()
            ? "No products match."
            : tab === "low"
              ? "Nothing is running low."
              : tab === "out"
                ? "Nothing is sold out."
                : tab === "untracked"
                  ? "Every product is tracked."
                  : "No products yet."
        }
        mobile={(p) => (
          <div className="flex justify-between gap-3 pl-14">
            <span className="text-cocoa/70">{categoryName(p.category)}</span>
            <StockLevel stock={p.stock} />
          </div>
        )}
      />
      {current && (
        <StockPanel
          key={current.slug}
          item={current}
          onClose={() => setOpen(null)}
        />
      )}
    </>
  );
}
