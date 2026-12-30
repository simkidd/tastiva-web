"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { archiveProduct, restoreProduct, type AdminProduct } from "@/lib/admin";
import { AdminHead } from "@/components/admin/AdminHead";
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
      It will disappear from the shop. You can bring it back later from the
      Archived tab.
    </ConfirmDialog>
  );
}

export function RestoreDialog({
  product,
  onClose,
}: {
  product: AdminProduct;
  onClose: () => void;
}) {
  const client = useQueryClient();
  return (
    <ConfirmDialog
      title={`Restore ${product.name}?`}
      confirm="Restore product"
      cancel="Keep it archived"
      onClose={onClose}
      onConfirm={async () => {
        await restoreProduct(product.slug);
        toast.success(`${product.name} restored`);
        void client.invalidateQueries({ queryKey: ["admin-products"] });
      }}
    >
      {product.hidden
        ? "It will return to the product list. The shop won’t show it until its category is shown again."
        : product.available
          ? "Customers will see it in the shop again and can order it."
          : "It will show in the shop again, marked as sold out."}
    </ConfirmDialog>
  );
}

/** Shown in place of the form, because an archived product can't be edited. */
export function ArchivedProduct({ product }: { product: AdminProduct }) {
  const [asking, setAsking] = useState(false);
  return (
    <>
      <AdminHead title={product.name} />
      <section className={`${card} space-y-3`}>
        <p>This product is archived. Restore it to edit it or sell it again.</p>
        <button
          type="button"
          onClick={() => setAsking(true)}
          className="btn bg-pink text-white hover:bg-pink/90"
        >
          Restore
        </button>
      </section>
      {asking && (
        <RestoreDialog product={product} onClose={() => setAsking(false)} />
      )}
    </>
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
        Removes the product from the shop. You can restore it later.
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
