import type { Metadata } from "next";
import { ProductsAdmin } from "./ProductsAdmin";

export const metadata: Metadata = { title: "Products" };

export default function Page() {
  return <ProductsAdmin />;
}
