import type { Metadata } from "next";
import Link from "next/link";
import { categories, listProductsPage } from "@/lib/catalog";
import { TileGrid } from "@/components/ProductTile";
import { productsUrl, type ProductQuery } from "@/components/products-url";
import { ShopFilters } from "@/components/ShopFilters";
import { PageHead } from "@/components/ui";

const PER_PAGE = 8;

type Props = {
  searchParams: Promise<ProductQuery & { page?: string }>;
};

const describe = ({ category, q }: ProductQuery) => {
  const counter = categories.find((c) => c.slug === category);
  return {
    counter,
    title: q ? `Results for “${q}”` : (counter?.name ?? "Everything"),
  };
};

export async function generateMetadata({
  searchParams,
}: Props): Promise<Metadata> {
  const f = await searchParams;
  return { title: describe(f).title };
}

/** Page numbers to link to: the first, the last and those around this one. */
const nearby = (page: number, last: number) =>
  Array.from({ length: last }, (_, i) => i + 1).filter(
    (n) => n === 1 || n === last || Math.abs(n - page) <= 1,
  );

export default async function Products({ searchParams }: Props) {
  const f = await searchParams;
  const { counter, title } = describe(f);
  const asked = Math.max(1, Math.floor(Number(f.page)) || 1);
  const first = await listProductsPage(f, asked, PER_PAGE);
  // A page past the end shows the last one.
  const page = Math.min(asked, first.totalPages);
  const { data, total, totalPages } =
    page === asked ? first : await listProductsPage(f, page, PER_PAGE);
  const from = (page - 1) * PER_PAGE + 1;
  const pageLink =
    "inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-cocoa/12 bg-white px-4 text-sm font-bold hover:bg-stone aria-[current]:bg-cocoa aria-[current]:text-white";

  return (
    <>
      <PageHead
        title={title}
        sub={
          counter && !f.q
            ? `Fresh from our ${counter.name.toLowerCase()} counter.`
            : "Fresh produce, hot meals, chilled sips, bakes and treats."
        }
        foods={counter ? [counter.slug] : ["treats", "meals", "sips"]}
        bg={counter?.tint ?? "#FFE69B"}
        slim
      />
      <div className="mx-auto max-w-6xl px-4 pb-16 md:px-6">
        <ShopFilters query={f} />
        {data.length > 0 ? (
          <>
            <p className="mb-3.5">
              {totalPages > 1
                ? `${from} to ${from + data.length - 1} of ${total} items`
                : `${total} ${total === 1 ? "item" : "items"}`}
            </p>
            <TileGrid items={data} />
          </>
        ) : (
          <div className="rounded-3xl border border-[#ECE8EA] bg-white px-6 py-12 text-center">
            <h2 className="text-4xl">Nothing matched</h2>
            <p className="mt-2.5">
              Try another word, or look through the full menu.
            </p>
            <Link href="/shop" className="btn mt-5 bg-berry text-white">
              See the menu
            </Link>
          </div>
        )}

        {totalPages > 1 && (
          <nav
            aria-label="Pages"
            className="mt-8 flex flex-wrap items-center justify-center gap-2"
          >
            {nearby(page, totalPages).map((n, i, all) => (
              <span key={n} className="flex items-center gap-2">
                {i > 0 && n - all[i - 1] > 1 && (
                  <span aria-hidden="true">…</span>
                )}
                <Link
                  href={productsUrl(f, { page: n })}
                  aria-label={`Page ${n}`}
                  aria-current={n === page ? "page" : undefined}
                  className={pageLink}
                >
                  {n}
                </Link>
              </span>
            ))}
            {page < totalPages && (
              <Link href={productsUrl(f, { page: page + 1 })} className={pageLink}>
                Next
              </Link>
            )}
          </nav>
        )}
      </div>
    </>
  );
}
