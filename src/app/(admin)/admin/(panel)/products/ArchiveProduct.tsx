"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { archiveProduct, type AdminProduct } from "@/lib/admin";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { card } from "@/components/ui";

export function ArchiveDialog({
  product,
  onArchived,
  onClose,
}: {
  product: AdminProduct;
  onArchived?: () => void;
  onClose: () => void;
}) {
  const client = useQueryClient();
  return (
    <ConfirmDialog
      title={`Archive ${product.name}?`}
      confirm="Archive product"
      cancel="Keep it"
      onClose={onClose}
      onConfirm={async () => {
        await archiveProduct(product.slug);
        toast.success(`${product.name} archived`);
        onArchived?.();
        void client.invalidateQueries({ queryKey: ["admin-products"] });
      }}
    >
      It will disappear from the shop and from this list. You can’t bring it
      back from the admin.
    </ConfirmDialog>
  );
}

/** The archive section on a product's own page. */
export function ArchiveProduct({
  product,
  back,
}: {
  product: AdminProduct;
  back: string;
}) {
  const [asking, setAsking] = useState(false);
  const router = useRouter();

  return (
    <section className={`${card} space-y-3`}>
      <h2 className="text-2xl">Archive</h2>
      <p className="text-sm text-cocoa/70">
        Removes the product from the shop and from the product list.
      </p>
      <button
        type="button"
        onClick={() => setAsking(true)}
        className="btn btn-sm border border-pink text-pink hover:bg-blush"
      >
        Archive
      </button>
      {asking && (
        <ArchiveDialog
          product={product}
          onArchived={() => router.push(back)}
          onClose={() => setAsking(false)}
        />
      )}
    </section>
  );
}
