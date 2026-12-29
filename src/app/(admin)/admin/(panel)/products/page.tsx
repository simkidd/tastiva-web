import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductsAdmin } from "./ProductsAdmin";

export const metadata: Metadata = { title: "Products" };

export default function Page() {
  return (
    <Suspense>
      <ProductsAdmin />
    </Suspense>
  );
}
