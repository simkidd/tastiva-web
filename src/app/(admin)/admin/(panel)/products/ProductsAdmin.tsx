"use client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { adminProducts, archiveProduct, type AdminProduct } from "@/lib/admin";
import { naira } from "@/lib/pricing";
import { AdminHead, ListState } from "@/components/admin/AdminHead";
import { Media } from "@/components/admin/Media";
import { ProductForm } from "@/components/admin/ProductForm";
import { card, input } from "@/components/ui";

export function ProductsAdmin() {
  const client = useQueryClient();
  const [open, setOpen] = useState<AdminProduct | "new" | null>(null);
  const [q, setQ] = useState("");
  const products = useQuery({
    queryKey: ["admin-products"],
    queryFn: adminProducts,
  });
  const refresh = () =>
    client.invalidateQueries({ queryKey: ["admin-products"] });
  const edit = (p: AdminProduct | "new") => {
    setOpen(p);
    window.scrollTo({ top: 0 });
  };
  const archive = async (p: AdminProduct) => {
    if (!confirm(`Archive ${p.name}? It will disappear from the shop.`)) return;
    try {
      await archiveProduct(p.slug);
      toast.success(`${p.name} archived`);
      if (open !== "new" && open?.slug === p.slug) setOpen(null);
      void refresh();
    } catch (e) {
      toast.error((e as Error).message);
    }
  };
  const rows = products.data?.filter((p) =>
    p.name.toLowerCase().includes(q.trim().toLowerCase()),
  );
  const editing = open === "new" || !open ? undefined : open;

  return (
    <>
      <AdminHead title="Products">
        <button
          type="button"
          className="btn bg-pink text-white hover:bg-pink/90"
          onClick={() => edit("new")}
        >
          Add product
        </button>
      </AdminHead>
      {open && (
        <ProductForm
          key={editing?.slug ?? "new"}
          product={editing}
          close={() => setOpen(null)}
          saved={() => {
            setOpen(null);
            void refresh();
          }}
        />
      )}
      {editing && (
        <Media
          key={`media-${editing.slug}`}
          product={editing}
          changed={() => void refresh()}
        />
      )}
      <input
        aria-label="Search products"
        placeholder="Search products"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        className={`${input} sm:max-w-xs`}
      />
      <ListState
        pending={products.isPending}
        error={products.error}
        empty={rows?.length === 0 && "No products found."}
      />
      {rows?.map((p) => (
        <div
          key={p.slug}
          className={`${card} flex flex-wrap items-center gap-3`}
        >
          <div className="min-w-40 flex-1">
            <p className="font-bold">{p.name}</p>
            <p className="text-xs text-cocoa/65 capitalize">
              {p.category} · {p.available ? "available" : "unavailable"}
            </p>
          </div>
          <b className="font-display text-xl">{naira(p.price)}</b>
          <button
            type="button"
            aria-label={`Edit ${p.name}`}
            className="btn btn-sm border border-cocoa/15 hover:border-cocoa"
            onClick={() => edit(p)}
          >
            Edit
          </button>
          <button
            type="button"
            aria-label={`Archive ${p.name}`}
            className="btn btn-sm text-pink hover:bg-blush"
            onClick={() => archive(p)}
          >
            Archive
          </button>
        </div>
      ))}
    </>
  );
}
