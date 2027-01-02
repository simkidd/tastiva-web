"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { categories } from "@/lib/catalog";
import { productsUrl, type ProductQuery } from "./products-url";
import { useCurrentInView } from "./useCurrentInView";

const pill =
  "inline-flex min-h-11 shrink-0 items-center rounded-full border border-cocoa/12 bg-white px-4 text-sm font-bold whitespace-nowrap hover:bg-stone aria-[current]:bg-cocoa aria-[current]:text-white aria-pressed:bg-cocoa aria-pressed:text-white";

export function ShopFilters({ query }: { query: ProductQuery }) {
  const router = useRouter();
  const pills = useCurrentInView<HTMLElement>(query.category);
  const { category, q, sort = "featured", inStock } = query;

  return (
    <div className="flex flex-wrap items-center gap-2 pt-5.5 pb-4.5">
      <nav
        ref={pills}
        aria-label="Categories"
        className="no-scrollbar relative -mx-4 flex gap-2 overflow-x-auto px-4 py-1 md:mx-0 md:px-1"
      >
        <Link
          href={productsUrl(query, { category: undefined })}
          aria-current={category ? undefined : "page"}
          className={pill}
        >
          All
        </Link>
        {categories.map((c) => (
          <Link
            key={c.slug}
            href={productsUrl(query, { category: c.slug })}
            aria-current={category === c.slug ? "page" : undefined}
            className={pill}
          >
            {c.name}
          </Link>
        ))}
      </nav>
      <div className="flex flex-wrap gap-2 lg:ml-auto">
        {q && (
          <Link
            href={productsUrl(query, { q: undefined })}
            aria-label={`Clear the search for ${q}`}
            className={`${pill} max-w-60`}
          >
            <span className="truncate">“{q}”</span>
            <span aria-hidden="true" className="ml-2">
              ✕
            </span>
          </Link>
        )}
        <button
          type="button"
          aria-pressed={inStock === "1"}
          onClick={() =>
            router.push(
              productsUrl(query, { inStock: inStock === "1" ? undefined : "1" }),
            )
          }
          className={`${pill} cursor-pointer`}
        >
          In stock
        </button>
        <select
          aria-label="Sort by"
          value={sort}
          onChange={(e) =>
            router.push(productsUrl(query, { sort: e.target.value }))
          }
          className="min-h-11 cursor-pointer rounded-xl border border-cocoa/12 bg-white px-3 text-base font-bold md:text-sm"
        >
          <option value="featured">Featured</option>
          <option value="price-asc">Price, low to high</option>
          <option value="price-desc">Price, high to low</option>
          <option value="name-asc">Name, A to Z</option>
        </select>
      </div>
    </div>
  );
}
