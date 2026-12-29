"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { categories } from "@/lib/catalog";

type Props = {
  category?: string;
  q?: string;
  sort?: string;
  inStock?: string;
  counts: Record<string, number>;
  shownCount: number;
  totalCount: number;
};

export function ShopFilters({
  category,
  q,
  sort = "featured",
  inStock,
  counts,
  shownCount,
  totalCount,
}: Props) {
  const router = useRouter();

  const buildUrl = (overrides: Record<string, string | undefined>) => {
    const next: Record<string, string> = {};
    const merged = { category, q, sort, inStock, ...overrides };
    if (merged.category) next.category = merged.category;
    if (merged.q) next.q = merged.q;
    if (merged.sort && merged.sort !== "featured") next.sort = merged.sort;
    if (merged.inStock === "1") next.inStock = "1";
    const qs = new URLSearchParams(next).toString();
    return qs ? `/shop?${qs}` : "/shop";
  };

  const hasFilters = Boolean(category || q || inStock === "1" || (sort && sort !== "featured"));

  return (
    <div className="mb-8 space-y-4 rounded-3xl border border-cocoa/10 bg-white p-4 shadow-xs sm:p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
          <Link
            href={buildUrl({ category: undefined })}
            className={`btn btn-sm shrink-0 rounded-full ${
              !category
                ? "bg-cocoa text-white"
                : "border border-cocoa/15 bg-stone text-cocoa hover:bg-cocoa/10"
            }`}
          >
            All ({counts.all ?? 0})
          </Link>
          {categories.map((c) => {
            const active = category === c.slug;
            return (
              <Link
                key={c.slug}
                href={buildUrl({ category: c.slug })}
                className={`btn btn-sm shrink-0 rounded-full text-cocoa transition-transform hover:-translate-y-0.5 ${
                  active ? "ring-2 ring-cocoa ring-offset-1" : "opacity-85 hover:opacity-100"
                }`}
                style={{ background: c.tint }}
              >
                {c.name} ({counts[c.slug] ?? 0})
              </Link>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            aria-pressed={inStock === "1"}
            onClick={() => router.push(buildUrl({ inStock: inStock === "1" ? undefined : "1" }))}
            className={`btn btn-sm rounded-full border transition-colors ${
              inStock === "1"
                ? "border-leaf bg-[#DDF0C8] text-leaf"
                : "border-cocoa/15 bg-white text-cocoa hover:bg-stone"
            }`}
          >
            {inStock === "1" ? "✓ In stock only" : "In stock only"}
          </button>

          <label className="flex items-center gap-2 text-xs font-bold text-cocoa/70">
            <span className="sr-only sm:not-sr-only">Sort</span>
            <select
              aria-label="Sort products"
              value={sort}
              onChange={(e) => router.push(buildUrl({ sort: e.target.value }))}
              className="min-h-9 rounded-full border border-cocoa/15 bg-stone px-3.5 py-1.5 text-xs font-bold text-cocoa focus:border-grape focus:outline-none cursor-pointer"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to high</option>
              <option value="price-desc">Price: High to low</option>
              <option value="name-asc">Name: A to Z</option>
            </select>
          </label>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-cocoa/10 pt-3 text-xs text-cocoa/70">
        <div className="flex flex-wrap items-center gap-2">
          <span>
            Showing <b>{shownCount}</b> of <b>{totalCount}</b> {totalCount === 1 ? "item" : "items"}
          </span>
          {q && (
            <Link
              href={buildUrl({ q: undefined })}
              className="inline-flex items-center gap-1 rounded-full bg-blush px-2.5 py-1 font-bold text-pink hover:bg-pink hover:text-white"
            >
              Search: “{q}” ×
            </Link>
          )}
          {category && (
            <Link
              href={buildUrl({ category: undefined })}
              className="inline-flex items-center gap-1 rounded-full bg-stone px-2.5 py-1 font-bold text-cocoa hover:bg-cocoa/10"
            >
              Counter: {categories.find((c) => c.slug === category)?.name ?? category} ×
            </Link>
          )}
        </div>

        {hasFilters && (
          <Link href="/shop" className="font-bold text-pink underline underline-offset-4">
            Reset all
          </Link>
        )}
      </div>
    </div>
  );
}
