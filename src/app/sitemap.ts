import type { MetadataRoute } from "next";
import { listProducts } from "@/lib/catalog";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const paths = [
    "",
    "/shop",
    "/products",
    "/bespoke",
    "/about",
    "/contact",
    "/faqs",
    ...(await listProducts()).map((p) => `/products/${p.slug}`),
  ];
  return paths.map((p) => ({ url: base + p }));
}
