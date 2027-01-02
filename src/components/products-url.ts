export type ProductQuery = {
  category?: string;
  q?: string;
  sort?: string;
  inStock?: string;
};

/** Address of the product list with these filters. */
export function productsUrl(
  query: ProductQuery,
  change: ProductQuery & { page?: number } = {},
) {
  // The page in `query` is left behind: a changed list starts at its first page.
  const { page = 1, ...rest } = change;
  const next: ProductQuery = { ...query, ...rest };
  const params = new URLSearchParams();
  for (const key of ["category", "q", "sort", "inStock"] as const)
    if (next[key] && next[key] !== "featured") params.set(key, next[key]);
  if (page > 1) params.set("page", String(page));
  return params.size ? `/products?${params}` : "/products";
}
