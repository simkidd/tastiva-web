"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Archive, ArchiveRestore, Pencil, Plus, Search } from "lucide-react";
import {
  adminProducts,
  categoryName,
  inventory,
  type AdminProduct,
} from "@/lib/admin";
import { categories } from "@/lib/catalog";
import { naira } from "@/lib/pricing";
import { AdminHead } from "@/components/admin/AdminHead";
import {
  DataTable,
  RowAction,
  type Column,
} from "@/components/admin/DataTable";
import { FilterTabs } from "@/components/admin/FilterTabs";
import { Pill } from "@/components/admin/Pill";
import { ProductName } from "@/components/admin/ProductName";
import { StockLevel } from "@/components/admin/StockLevel";
import { input } from "@/components/ui";
import { ArchiveDialog, RestoreDialog } from "./ArchiveProduct";

const options = (p: AdminProduct) =>
  [
    p.sizes.length &&
      `${p.sizes.length} ${p.sizes.length === 1 ? "size" : "sizes"}`,
    p.addOns.length &&
      `${p.addOns.length} ${p.addOns.length === 1 ? "add-on" : "add-ons"}`,
  ]
    .filter(Boolean)
    .join(", ");

const status = (p: AdminProduct) =>
  p.archived
    ? "Archived"
    : p.hidden
      ? "Category hidden"
      : p.available
        ? "Available"
        : "Unavailable";
const Status = ({ p }: { p: AdminProduct }) => (
  <Pill on={status(p) === "Available"}>{status(p)}</Pill>
);
const Price = ({ p }: { p: AdminProduct }) => (
  <span className="tabular-nums">
    {p.regularPrice !== undefined && (
      <del className="mr-2 text-cocoa/65">
        <span className="sr-only">Usual price </span>
        {naira(p.regularPrice)}
      </del>
    )}
    <b>{naira(p.price)}</b>
  </span>
);

export function ProductsAdmin() {
  const params = useSearchParams();
  const [tab, setTab] = useState(params.get("category") ?? "all");
  const [q, setQ] = useState(params.get("q") ?? "");
  const [archiving, setArchiving] = useState<AdminProduct | null>(null);
  const [restoring, setRestoring] = useState<AdminProduct | null>(null);
  const products = useQuery({
    queryKey: ["admin-products"],
    queryFn: adminProducts,
  });
  const items = useQuery({ queryKey: ["inventory"], queryFn: inventory });

  // The filters live in the address, so coming back from a product keeps them.
  const query = (category: string, text: string) => {
    const s = new URLSearchParams({
      ...(category !== "all" && { category }),
      ...(text.trim() && { q: text.trim() }),
    }).toString();
    return s ? `?${s}` : "";
  };
  const filter = (category: string, text: string) => {
    setTab(category);
    setQ(text);
    window.history.replaceState(
      null,
      "",
      `/admin/products${query(category, text)}`,
    );
  };

  const link = (p: AdminProduct) =>
    `/admin/products/${encodeURIComponent(p.slug)}${query(tab, q)}`;
  const stock = (p: AdminProduct) =>
    items.data?.find((i) => i.slug === p.slug)?.stock;
  const found = (products.data ?? []).filter((p) =>
    p.name.toLowerCase().includes(q.trim().toLowerCase()),
  );
  const active = found.filter((p) => !p.archived);
  const archived = found.filter((p) => p.archived);
  const rows =
    tab === "archived"
      ? archived
      : active.filter((p) => tab === "all" || p.category === tab);

  const columns: Column<AdminProduct>[] = [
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
      key: "options",
      header: "Options",
      cell: (p) => options(p) || <span className="text-cocoa/60">–</span>,
      className: "max-xl:hidden",
    },
    {
      key: "stock",
      header: "Stock",
      cell: (p) => <StockLevel stock={stock(p)} />,
      className: "whitespace-nowrap",
    },
    {
      key: "status",
      header: "Status",
      cell: (p) => <Status p={p} />,
    },
    {
      key: "price",
      header: "Price",
      align: "right",
      cell: (p) => <Price p={p} />,
    },
  ];

  return (
    <>
      <AdminHead title="Products">
        <div className="flex w-full flex-wrap gap-2 sm:w-auto">
          <div className="relative min-w-48 flex-1 sm:w-64">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-cocoa/60"
              aria-hidden
            />
            <input
              type="search"
              aria-label="Search products"
              placeholder="Search products"
              value={q}
              onChange={(e) => filter(tab, e.target.value)}
              className={`${input} pl-10`}
            />
          </div>
          <Link
            href={`/admin/products/new${query(tab, q)}`}
            className="btn min-h-12 bg-pink text-white hover:bg-pink/90"
          >
            <Plus className="size-4" aria-hidden />
            Add product
          </Link>
        </div>
      </AdminHead>
      <FilterTabs
        label="Filter by category"
        value={tab}
        onChange={(id) => filter(id, q)}
        tabs={[
          { id: "all", label: "All", count: active.length },
          ...categories.map((c) => ({
            id: c.slug,
            label: c.name,
            count: active.filter((p) => p.category === c.slug).length,
          })),
          { id: "archived", label: "Archived", count: archived.length },
        ]}
      />
      <DataTable
        key={`${tab} ${q}`}
        label="Products"
        rows={rows}
        columns={columns}
        rowKey={(p) => p.slug}
        href={link}
        actions={(p) =>
          p.archived ? (
            <RowAction
              label={`Restore ${p.name}`}
              icon={ArchiveRestore}
              onClick={() => setRestoring(p)}
            />
          ) : (
            <>
              <RowAction
                label={`Edit ${p.name}`}
                icon={Pencil}
                href={link(p)}
              />
              <RowAction
                label={`Archive ${p.name}`}
                icon={Archive}
                onClick={() => setArchiving(p)}
              />
            </>
          )
        }
        pending={products.isPending}
        error={products.data ? null : products.error}
        empty={
          tab === "archived" && !q.trim()
            ? "No archived products."
            : q.trim() || tab !== "all"
              ? "No products match."
              : "No products yet."
        }
        mobile={(p) => (
          <div className="flex items-center justify-between gap-3 pl-14">
            <span className="flex flex-wrap gap-x-3">
              <Price p={p} />
              {typeof stock(p) === "number" && <StockLevel stock={stock(p)} />}
            </span>
            <Status p={p} />
          </div>
        )}
      />
      {restoring && (
        <RestoreDialog product={restoring} onClose={() => setRestoring(null)} />
      )}
      {archiving && (
        <ArchiveDialog product={archiving} onClose={() => setArchiving(null)} />
      )}
    </>
  );
}
