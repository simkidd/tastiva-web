"use client";
import Link from "next/link";
import { useState } from "react";
import { categories, type Product } from "@/lib/catalog";
import { Grid } from "./ProductCard";

export function Craving({ items }: { items: Product[] }) {
  const [tab, setTab] = useState("popular");
  const shown =
    tab === "popular"
      ? items.filter((p) => p.available).slice(0, 4)
      : items.filter((p) => p.category === tab);

  const activeName =
    tab === "popular"
      ? "everything"
      : categories.find((c) => c.slug === tab)?.name.toLowerCase() ?? "all";

  return (
    <>
      <div className="no-scrollbar mb-6 flex gap-2 overflow-x-auto pb-1 md:justify-center">
        {[{ slug: "popular", name: "Popular" }, ...categories].map((c) => (
          <button
            key={c.slug}
            type="button"
            aria-pressed={tab === c.slug}
            onClick={() => setTab(c.slug)}
            className={`btn btn-sm shrink-0 rounded-full ${
              tab === c.slug
                ? "bg-mango text-cocoa ring-2 ring-cocoa/20"
                : "border border-cocoa/15 bg-white text-cocoa hover:bg-stone"
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      <Grid items={shown} />

      <div className="mt-8 text-center">
        <Link
          href={tab === "popular" ? "/shop" : `/products?category=${tab}`}
          className="btn border border-cocoa/15 bg-white text-cocoa hover:bg-stone"
        >
          Explore {activeName} →
        </Link>
      </div>
    </>
  );
}
