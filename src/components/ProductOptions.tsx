"use client";
import { Minus, Plus } from "lucide-react";
import { useId, useState } from "react";
import type { Product } from "@/lib/catalog";
import { naira, unitPrice, type Line } from "@/lib/pricing";

const MOST = 20;

/** The size, extras and amount someone is choosing for one product. */
export function useChoice(p: Product) {
  const [sizeId, setSize] = useState(
    (p.sizes.find((s) => s.priceDelta === 0) ?? p.sizes[0])?.id,
  );
  const [extras, setExtras] = useState<string[]>([]);
  const [qty, setQty] = useState(1);
  const size = p.sizes.find((s) => s.id === sizeId);
  const chosen = p.addOns.filter((a) => extras.includes(a.id));

  return {
    size,
    setSize,
    extras,
    toggle: (id: string) =>
      setExtras((e) => (e.includes(id) ? e.filter((x) => x !== id) : [...e, id])),
    qty,
    setQty,
    price: unitPrice(p.price, size, chosen),
    usualPrice:
      p.regularPrice === undefined
        ? undefined
        : unitPrice(p.regularPrice, size, chosen),
    line: (): Line => ({
      key: [p.slug, size?.id, ...chosen.map((a) => a.id)]
        .filter(Boolean)
        .join("|"),
      slug: p.slug,
      name: p.name,
      options: [size?.label, ...chosen.map((a) => a.label)]
        .filter(Boolean)
        .join(", "),
      unitPrice: unitPrice(p.price, size, chosen),
      qty,
    }),
  };
}
export type Choice = ReturnType<typeof useChoice>;

export function OptionFields({ p, choice }: { p: Product; choice: Choice }) {
  const name = useId();
  return (
    <>
      {p.sizes.length > 0 && (
        <fieldset className="mt-5">
          <legend className="font-bold">Size</legend>
          <div className="mt-1.5 grid grid-cols-3 gap-2">
            {p.sizes.map((s) => (
              <label
                key={s.id}
                className="relative block min-w-0 cursor-pointer rounded-[14px] border-2 border-cocoa/12 bg-white p-3 leading-tight font-bold wrap-anywhere has-checked:border-cocoa has-checked:bg-[#FFE69B] has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-grape"
              >
                <input
                  type="radio"
                  name={name}
                  checked={s.id === choice.size?.id}
                  onChange={() => choice.setSize(s.id)}
                  className="absolute opacity-0"
                />
                {s.label}
                <span className="mt-1 block text-sm font-medium tabular-nums">
                  {naira(p.price + s.priceDelta)}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
      {p.addOns.length > 0 && (
        <fieldset className="mt-5">
          <legend className="font-bold">Extras</legend>
          {p.addOns.map((a) => (
            <label
              key={a.id}
              className="flex min-h-12 cursor-pointer items-center gap-3"
            >
              <input
                type="checkbox"
                checked={choice.extras.includes(a.id)}
                onChange={() => choice.toggle(a.id)}
                className="size-5 shrink-0 accent-berry"
              />
              <span className="min-w-0 wrap-anywhere">{a.label}</span>
              <span className="ml-auto tabular-nums">
                +{naira(a.priceDelta)}
              </span>
            </label>
          ))}
        </fieldset>
      )}
    </>
  );
}

export function Amount({ choice }: { choice: Choice }) {
  const button =
    "grid min-h-13 w-11 cursor-pointer place-items-center rounded-xl disabled:cursor-default disabled:opacity-50";
  return (
    <span className="inline-flex shrink-0 items-center rounded-xl bg-cocoa font-bold text-white">
      <button
        type="button"
        aria-label="One less"
        disabled={choice.qty <= 1}
        onClick={() => choice.setQty(choice.qty - 1)}
        className={button}
      >
        <Minus size={18} aria-hidden="true" />
      </button>
      <output className="min-w-6 text-center tabular-nums">{choice.qty}</output>
      <button
        type="button"
        aria-label="One more"
        disabled={choice.qty >= MOST}
        onClick={() => choice.setQty(choice.qty + 1)}
        className={button}
      >
        <Plus size={18} aria-hidden="true" />
      </button>
    </span>
  );
}
