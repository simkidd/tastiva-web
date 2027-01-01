import type { Metadata } from "next";
import Link from "next/link";
import { categories, getCategoryCounts, listProductsPage } from "@/lib/catalog";
import { Grid } from "@/components/ProductCard";
import { ShopFilters } from "@/components/ShopFilters";
import { PageHead } from "@/components/ui";

export const metadata: Metadata = { title: "Shop" };

export default async function Shop({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string; page?: string; sort?: string; inStock?: string }>;
}) {
  const f = await searchParams;
  const page = Math.max(1, Math.floor(Number(f.page)) || 1);
  const [{ data: items, total, totalPages }, counts] = await Promise.all([
    listProductsPage(f, page),
    getCategoryCounts(),
  ]);

  const activeCategory = categories.find((c) => c.slug === f.category);
  const title = activeCategory ? activeCategory.name : f.q ? `Results for “${f.q}”` : "Shop everything";
  const sub = activeCategory
    ? `Fresh from our ${activeCategory.name.toLowerCase()} counter.`
    : "Fresh produce, hot meals, chilled sips, bakes and treats.";

  const href = (n: number) =>
    `/shop?${new URLSearchParams({
      ...(f.category && { category: f.category }),
      ...(f.q && { q: f.q }),
      ...(f.sort && { sort: f.sort }),
      ...(f.inStock && { inStock: f.inStock }),
      page: String(n),
    })}`;

  return (
    <>
      <PageHead
        title={title}
        sub={sub}
        foods={activeCategory ? [activeCategory.slug] : ["treats", "meals", "sips"]}
        bg={activeCategory?.tint ?? "#FFE69B"}
        slim
      />

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <ShopFilters
          category={f.category}
          q={f.q}
          sort={f.sort}
          inStock={f.inStock}
          counts={counts}
          shownCount={items.length}
          totalCount={total}
        />

        {items.length ? (
          <Grid items={items} />
        ) : (
          <div className="rounded-3xl border border-cocoa/10 bg-white p-10 text-center shadow-xs">
            <h2 className="text-3xl">Nothing matched</h2>
            <p className="mt-2 text-sm text-cocoa/70">
              Try clearing your filters or browsing all five counters.
            </p>
            <Link href="/shop" className="btn mt-5 bg-pink text-white hover:bg-pink/90">
              Show all items
            </Link>
          </div>
        )}

        {totalPages > 1 && (
          <nav aria-label="Pages" className="mt-10 flex items-center justify-center gap-3">
            {page > 1 && (
              <Link
                className="btn border border-cocoa/15 bg-white text-cocoa hover:bg-stone"
                href={href(page - 1)}
              >
                ← Previous
              </Link>
            )}
            <span className="px-3 text-sm font-bold text-cocoa/70">
              Page {page} of {totalPages}
            </span>
            {page < totalPages && (
              <Link
                className="btn border border-cocoa/15 bg-white text-cocoa hover:bg-stone"
                href={href(page + 1)}
              >
                Next →
              </Link>
            )}
          </nav>
        )}
      </div>
    </>
  );
}
