"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { adminProducts } from "@/lib/admin";
import { ListState } from "@/components/admin/AdminHead";
import { ArchivedProduct } from "./ArchiveProduct";
import { ProductForm } from "./ProductForm";

/** The add and edit page. Without a slug it adds a product. */
export function ProductEditor({ slug }: { slug?: string }) {
  const filters = useSearchParams().toString();
  const back = `/admin/products${filters ? `?${filters}` : ""}`;
  const products = useQuery({
    queryKey: ["admin-products"],
    queryFn: adminProducts,
    enabled: !!slug,
  });
  const product = products.data?.find((p) => p.slug === slug);

  return (
    <>
      <Link
        href={back}
        className="inline-flex min-h-9 items-center gap-2 text-sm font-bold text-cocoa/70 hover:text-cocoa"
      >
        <ArrowLeft className="size-4" aria-hidden />
        All products
      </Link>
      {product?.archived ? (
        <ArchivedProduct product={product} />
      ) : !slug || product ? (
        <ProductForm key={slug ?? "new"} product={product} back={back} />
      ) : (
        <ListState
          pending={products.isPending}
          error={products.error}
          empty="This product was not found. It may have been deleted or renamed."
        />
      )}
    </>
  );
}
