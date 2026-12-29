"use client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  adminProducts,
  lowStock,
  setStock,
  type AdminProduct,
} from "@/lib/admin";
import { AdminHead, ListState } from "@/components/admin/AdminHead";
import { card, input } from "@/components/ui";

export function InventoryAdmin() {
  const client = useQueryClient();
  const products = useQuery({
    queryKey: ["admin-products"],
    queryFn: adminProducts,
  });
  const low = useQuery({ queryKey: ["low-stock"], queryFn: lowStock });
  const save = async (e: React.FormEvent<HTMLFormElement>, p: AdminProduct) => {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    try {
      await setStock(p, Number(f.get("stock")), String(f.get("reason")));
      toast.success(`${p.name} updated`);
      form.reset();
      void client.invalidateQueries({ queryKey: ["admin-products"] });
      void client.invalidateQueries({ queryKey: ["low-stock"] });
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  return (
    <>
      <AdminHead
        title="Inventory"
        note="Enter the counted quantity and why it changed. The API shows current stock only for items with 5 or fewer left."
      />
      <ListState pending={products.isPending} error={products.error} />
      {products.data?.map((p) => {
        const stock =
          p.stock ?? low.data?.find((l) => l.slug === p.slug)?.stock;
        return (
          <form
            key={p.slug}
            onSubmit={(e) => save(e, p)}
            className={`${card} flex flex-wrap items-center gap-2`}
          >
            <p className="min-w-40 flex-1 font-bold">
              {p.name}
              {stock !== undefined && (
                <span
                  className={`block text-xs ${stock <= 5 ? "text-pink" : "text-cocoa/65"}`}
                >
                  {stock} in stock
                </span>
              )}
            </p>
            <input
              name="stock"
              type="number"
              min={0}
              step={1}
              required
              aria-label={`Stock for ${p.name}`}
              placeholder="Qty"
              className={`${input} max-w-24`}
            />
            <input
              name="reason"
              required
              minLength={3}
              maxLength={100}
              aria-label={`Reason for ${p.name}`}
              placeholder="Reason"
              className={`${input} max-w-48`}
            />
            <button className="btn bg-cocoa text-white hover:bg-cocoa/90">
              Update
            </button>
          </form>
        );
      })}
    </>
  );
}
