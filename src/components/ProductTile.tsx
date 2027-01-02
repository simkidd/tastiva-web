"use client";
import Link from "next/link";
import type { Product } from "@/lib/catalog";
import { naira } from "@/lib/pricing";
import { useCart } from "@/stores/cart.store";
import { AddButton } from "./AddButton";
import { Photo } from "./ProductCard";
import { QuickAdd } from "./QuickAdd";

// Phones and tablets always show the "tall" card. The others change it on a computer.
const layouts = {
  tall: { card: "", photo: "", sizes: "25vw" },
  /** Tall, with the photo filling whatever height the row has. */
  fill: {
    card: "",
    photo: "lg:aspect-auto lg:min-h-[220px] lg:flex-1",
    sizes: "25vw",
  },
  /** Photo on the left. */
  row: {
    card: "lg:grid lg:grid-cols-[var(--photo,148px)_minmax(0,1fr)]",
    photo: "lg:aspect-auto lg:min-h-37",
    sizes: "190px",
  },
  /** The main one in a section. */
  big: {
    card: "",
    photo: "lg:aspect-auto lg:min-h-90 lg:flex-1",
    sizes: "620px",
  },
};

export function ProductTile({
  p,
  layout = "tall",
  className = "",
}: {
  p: Product;
  layout?: keyof typeof layouts;
  className?: string;
}) {
  const style = layouts[layout];
  const sideBySide = layout === "row" || layout === "big";
  const size = p.sizes.find((s) => s.priceDelta === 0)?.label;
  const inBag = useCart((s) =>
    s.lines.reduce((n, l) => (l.slug === p.slug ? n + l.qty : n), 0),
  );

  return (
    <article
      className={`group relative flex min-w-0 flex-col overflow-hidden rounded-[20px] border border-[#ECE8EA] bg-white md:rounded-3xl ${style.card} ${className}`}
    >
      <Link
        href={`/products/${p.slug}`}
        tabIndex={-1}
        aria-hidden="true"
        className={`flex aspect-square md:aspect-[1.2] ${style.photo}`}
      >
        <Photo
          p={p}
          sizes={`(max-width:1023px) 50vw, ${style.sizes}`}
          className="min-w-0 flex-1"
        />
      </Link>
      {p.badge && (
        <span className="sticker absolute top-2.5 left-2.5 bg-mango text-cocoa">
          {p.badge}
        </span>
      )}
      <div
        className={`flex flex-col p-3 md:p-4 ${layout === "big" ? "lg:px-5.5 lg:pt-5 lg:pb-5.5" : ""} ${layout === "tall" || layout === "row" ? "flex-1" : "max-lg:flex-1"}`}
      >
        <h3
          className={`text-xl text-balance wrap-anywhere md:text-[23px] ${layout === "big" ? "lg:text-4xl" : ""}`}
        >
          <Link href={`/products/${p.slug}`}>{p.name}</Link>
        </h3>
        <p
          className={`mt-1.5 hidden text-sm leading-snug md:block ${layout === "big" ? "lg:text-base" : ""}`}
        >
          {p.description}
        </p>
        <div
          className={`mt-auto grid gap-2.5 pt-2.5 ${sideBySide ? "lg:flex lg:flex-wrap lg:items-center lg:justify-between" : ""}`}
        >
          <p
            className={`text-lg font-extrabold text-berry tabular-nums ${layout === "big" ? "lg:text-[22px]" : ""}`}
          >
            {naira(p.price)}
            {p.regularPrice !== undefined && (
              <del className="ml-2 text-sm font-semibold text-cocoa/70">
                <span className="sr-only">Usual price </span>
                {naira(p.regularPrice)}
              </del>
            )}
            {size && (
              <small className="ml-1.5 text-[13px] font-semibold text-cocoa">
                {size}
              </small>
            )}
          </p>
          {!p.available ? (
            <button disabled className="btn bg-cocoa text-white">
              Sold out
            </button>
          ) : p.sizes.length + p.addOns.length > 0 ? (
            <QuickAdd
              p={p}
              label={
                inBag
                  ? `${inBag} ${p.name} in your bag, add another`
                  : `Add ${p.name}, choose options`
              }
              className="btn bg-cocoa text-white"
            >
              {inBag ? `${inBag} in bag` : "Add"}
            </QuickAdd>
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

/** Plain list of products. */
export const TileGrid = ({ items }: { items: Product[] }) => (
  <div className="grid grid-cols-2 gap-3 md:gap-3.5 lg:grid-cols-4">
    {items.map((p) => (
      <ProductTile key={p.slug} p={p} />
    ))}
  </div>
);
