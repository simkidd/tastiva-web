import Link from "next/link";
import type { Product } from "@/lib/catalog";
import { naira } from "@/lib/pricing";
import { AddButton } from "@/components/AddButton";
import { Photo } from "@/components/ProductCard";

/** Product card with the photo to the edge, used in the homepage lists. */
export function HomeCard({ p }: { p: Product }) {
  const configurable = p.sizes.length + p.addOns.length > 0;

  return (
    <article className="group relative flex min-w-0 flex-col overflow-hidden rounded-[20px] border border-[#ECE8EA] bg-white md:rounded-3xl">
      <Link href={`/products/${p.slug}`} tabIndex={-1} aria-hidden="true">
        <Photo p={p} className="aspect-square md:aspect-[1.2]" />
      </Link>
      {p.badge && (
        <span className="sticker absolute top-2.5 left-2.5 bg-mango text-cocoa">
          {p.badge}
        </span>
      )}
      <div className="flex flex-1 flex-col p-3 md:p-4">
        <h3 className="text-xl text-balance break-words md:text-[23px]">
          <Link href={`/products/${p.slug}`}>{p.name}</Link>
        </h3>
        <p className="mt-1.5 hidden text-sm leading-snug md:block">
          {p.description}
        </p>
        <p className="mt-auto pt-2.5 text-lg font-extrabold text-berry tabular-nums">
          {naira(p.price)}
          {p.regularPrice !== undefined && (
            <del className="ml-2 text-sm font-semibold text-cocoa/70">
              <span className="sr-only">Usual price </span>
              {naira(p.regularPrice)}
            </del>
          )}
        </p>
        <div className="mt-2.5 grid">
          {!p.available ? (
            <button disabled className="btn bg-cocoa text-white">
              Sold out
            </button>
          ) : configurable ? (
            <Link
              href={`/products/${p.slug}`}
              aria-label={`Choose options for ${p.name}`}
              className="btn bg-mango px-2 text-cocoa"
            >
              Choose options
            </Link>
          ) : (
            <AddButton
              line={{
                key: p.slug,
                slug: p.slug,
                name: p.name,
                options: "",
                unitPrice: p.price,
              }}
            />
          )}
        </div>
      </div>
    </article>
  );
}
