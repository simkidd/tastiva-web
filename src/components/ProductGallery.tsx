"use client";
import Image from "next/image";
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
        className="grid aspect-square w-full place-items-center rounded-[28px] p-6 text-center font-display text-3xl"
        style={{ background: tint }}
      >
        {p.name}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="relative aspect-[5/4] overflow-hidden rounded-[28px] md:aspect-square" style={{ background: tint }}>
        <Image
          src={imgs[active]}
          alt={p.name}
          fill
          preload
          sizes="(max-width:1023px) 100vw, 600px"
          className="object-cover"
        />
        {p.badge && (
          <span className="sticker absolute top-4 left-4 bg-mango text-cocoa">{p.badge}</span>
        )}
      </div>
      {imgs.length > 1 && (
        <div className="grid grid-cols-5 gap-3">
          {imgs.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`View photo ${i + 1} of ${p.name}`}
              aria-pressed={active === i}
              className="relative aspect-square cursor-pointer overflow-hidden rounded-[18px] outline-offset-2 aria-pressed:outline-3 aria-pressed:outline-cocoa focus-visible:outline-3 focus-visible:outline-grape"
            >
              <Image src={src} alt="" fill sizes="120px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
