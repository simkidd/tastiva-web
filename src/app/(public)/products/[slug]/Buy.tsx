"use client";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import type { Product } from "@/lib/catalog";
import { naira, unitPrice } from "@/lib/pricing";
import { useCart } from "@/stores/cart.store";

export function Buy({ p }: { p: Product }) {
  const [sizeId, setSize] = useState(p.sizes.find((s) => s.priceDelta === 0)?.id);
  const [extras, setExtras] = useState<string[]>([]);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const add = useCart((s) => s.add);

  const size = p.sizes.find((s) => s.id === sizeId);
  const chosen = p.addOns.filter((a) => extras.includes(a.id));
  const price = unitPrice(p.price, size, chosen);

  const submit = () => {
    add({
      key: [p.slug, size?.id, ...chosen.map((a) => a.id)].join("|"),
      slug: p.slug,
      name: p.name,
      options: [size?.label, ...chosen.map((a) => a.label)].filter(Boolean).join(", "),
      unitPrice: price,
      qty,
    });
    setAdded(true);
    toast.success(`${qty} × ${p.name} added to your bag`);
  };

  return (
    <div className="space-y-5 rounded-3xl border border-cocoa/10 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex items-baseline justify-between">
        <p className="font-display text-4xl text-pink">
          {naira(price)}
          {p.regularPrice !== undefined && (
            <del className="ml-3 text-2xl text-cocoa/60">
              <span className="sr-only">Usual price </span>
              {naira(unitPrice(p.regularPrice, size, chosen))}
            </del>
          )}
        </p>
        <span className={`rounded-full px-3 py-1 text-xs font-bold ${p.available ? "bg-[#DDF0C8] text-leaf" : "bg-stone text-cocoa/60"}`}>
          {p.available ? "Available today" : "Sold out"}
        </span>
      </div>

      {p.sizes.length > 0 && (
        <fieldset className="space-y-2">
          <legend className="text-xs font-bold tracking-wider text-cocoa/65 uppercase">Size</legend>
          <div className="flex flex-wrap gap-2">
            {p.sizes.map((s) => (
              <label
                key={s.id}
                className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border-2 border-cocoa/10 bg-white px-4 py-2 text-sm font-bold transition-colors has-checked:border-cocoa has-checked:bg-mango/30"
              >
                <input
                  type="radio"
                  name="size"
                  checked={s.id === sizeId}
                  onChange={() => setSize(s.id)}
                  className="sr-only"
                />
                <span>{s.label}</span>
                {s.priceDelta !== 0 && (
                  <span className="text-xs text-cocoa/65">
                    {s.priceDelta > 0 ? `+${naira(s.priceDelta)}` : naira(s.priceDelta)}
                  </span>
                )}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {p.addOns.length > 0 && (
        <fieldset className="space-y-2">
          <legend className="text-xs font-bold tracking-wider text-cocoa/65 uppercase">Add-ons</legend>
          <div className="flex flex-wrap gap-2">
            {p.addOns.map((a) => (
              <label
                key={a.id}
                className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border-2 border-cocoa/10 bg-white px-4 py-2 text-sm font-bold transition-colors has-checked:border-grape has-checked:bg-[#EBD3F5]/60"
              >
                <input
                  type="checkbox"
                  checked={extras.includes(a.id)}
                  onChange={(e) =>
                    setExtras(e.target.checked ? [...extras, a.id] : extras.filter((x) => x !== a.id))
                  }
                  className="accent-grape"
                />
                <span>{a.label}</span>
                <span className="text-xs text-cocoa/65">+{naira(a.priceDelta)}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
        <span className="text-xs font-bold tracking-wider text-cocoa/65 uppercase">Quantity</span>
        <div className="inline-flex items-center rounded-xl border border-cocoa/15 bg-stone p-1">
          <button
            type="button"
            aria-label="Decrease quantity"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            className="grid size-9 place-items-center rounded-lg bg-white font-bold text-cocoa shadow-2xs transition-colors hover:bg-mango/30"
          >
            −
          </button>
          <span className="min-w-10 text-center text-sm font-bold">{qty}</span>
          <button
            type="button"
            aria-label="Increase quantity"
            onClick={() => setQty((q) => Math.min(20, q + 1))}
            className="grid size-9 place-items-center rounded-lg bg-white font-bold text-cocoa shadow-2xs transition-colors hover:bg-mango/30"
          >
            +
          </button>
        </div>
      </div>

      <button
        type="button"
        disabled={!p.available}
        onClick={submit}
        className="btn btn-lg w-full bg-pink text-white hover:bg-pink/90"
      >
        {p.available ? `Add to bag · ${naira(price * qty)}` : "Sold out"}
      </button>

      {added && (
        <div role="status" className="flex items-center justify-between rounded-2xl bg-[#DDF0C8] px-4 py-3 text-sm font-bold text-leaf">
          <span>Added to your bag.</span>
          <Link href="/cart" className="underline underline-offset-4 hover:text-cocoa">
            View bag →
          </Link>
        </div>
      )}
    </div>
  );
}
