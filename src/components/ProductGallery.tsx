"use client";
import { useState } from "react";
import { categories, type Product } from "@/lib/catalog";

export function ProductGallery({ p }: { p: Product }) {
  const imgs = p.images?.length ? p.images : p.image ? [p.image] : [];
  const [active, setActive] = useState(0);
  const tint = categories.find((c) => c.slug === p.category)?.tint ?? "#F7F5F6";

  if (!imgs.length) {
    return (
      <div
        role="img"
        aria-label={`${p.name}, photo coming`}
        className="grid aspect-square w-full place-items-center rounded-2xl p-6 text-center font-display text-3xl"
        style={{ background: tint }}
      >
        {p.name}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-2xl" style={{ background: tint }}>
        <img
          src={imgs[active]}
          alt={p.name}
          className="aspect-square w-full object-cover transition-all duration-200"
        />
      </div>
      {imgs.length > 1 && (
        <div className="flex gap-2.5">
          {imgs.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`View photo ${i + 1} of ${p.name}`}
              className={`overflow-hidden rounded-xl border-2 transition-all cursor-pointer ${
                active === i ? "border-pink ring-2 ring-pink/25" : "border-cocoa/10 opacity-70 hover:opacity-100"
              }`}
            >
              <img src={src} alt="" className="size-16 object-cover sm:size-20" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
