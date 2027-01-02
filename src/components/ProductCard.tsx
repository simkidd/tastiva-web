"use client";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import { categories, type Product } from "@/lib/catalog";
import { naira } from "@/lib/pricing";
import { useCart } from "@/stores/cart.store";

export function Photo({
  p,
  className = "",
  sizes = "(max-width:768px) 50vw, 25vw",
}: {
  p: Product;
  className?: string;
  sizes?: string;
}) {
  const tint = categories.find((c) => c.slug === p.category)?.tint;
  const primary = p.image ?? p.images?.[0];
  const secondary = p.images?.[1];

  return primary ? (
    <div className={`relative overflow-hidden ${className}`} style={{ background: tint }}>
      <Image
        src={primary}
        alt={p.name}
        fill
        sizes={sizes}
        className="object-cover transition-opacity duration-300 group-hover:opacity-0"
      />
      {secondary && (
        <Image
          src={secondary}
          alt=""
          aria-hidden="true"
          fill
          sizes={sizes}
          className="object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />
      )}
    </div>
  ) : (
    <div
      role="img"
      aria-label={`${p.name}, photo coming`}
      className={`grid w-full place-items-center p-3 text-center font-display text-2xl ${className}`}
      style={{ background: tint }}
    >
      {p.name}
    </div>
  );
}

export function ProductCard({ p }: { p: Product }) {
  const add = useCart((s) => s.add);
  const configurable = p.sizes.length + p.addOns.length > 0;

  return (
    <article className="group flex flex-col gap-2 rounded-3xl border border-[#ECE8EA] bg-white p-3">
      <Link href={`/products/${p.slug}`} className="relative block">
        <Photo p={p} className="aspect-square rounded-2xl" />
        {p.badge && (
          <span className="sticker absolute top-2.5 left-2.5 bg-mango text-cocoa">
            {p.badge}
          </span>
        )}
      </Link>
      <p className="text-xs font-bold uppercase">{p.category}</p>
      <h3 className="text-2xl">
        <Link href={`/products/${p.slug}`}>{p.name}</Link>
      </h3>
      <p className="font-display text-2xl text-pink">
        {naira(p.price)}
        {p.regularPrice !== undefined && (
          <del className="ml-2 text-lg text-cocoa/60">
            <span className="sr-only">Usual price </span>
            {naira(p.regularPrice)}
          </del>
        )}
      </p>
      {!p.available ? (
        <button disabled className="btn mt-auto bg-cocoa text-white">
          Sold out
        </button>
      ) : configurable ? (
        <Link href={`/products/${p.slug}`} className="btn mt-auto bg-mango text-cocoa">
          Choose options
        </Link>
      ) : (
        <button
          type="button"
          className="btn mt-auto bg-cocoa text-white"
          onClick={() => {
            add({ key: p.slug, slug: p.slug, name: p.name, options: "", unitPrice: p.price, qty: 1 });
            toast.success(`${p.name} added to your bag`);
          }}
        >
          Add to bag
        </button>
      )}
    </article>
  );
}

export const Grid = ({ items }: { items: Product[] }) => (
  <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
    {items.map((p) => (
      <ProductCard key={p.slug} p={p} />
    ))}
  </div>
);
