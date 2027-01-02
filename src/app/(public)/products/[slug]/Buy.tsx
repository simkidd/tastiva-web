"use client";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import type { Product } from "@/lib/catalog";
import { naira } from "@/lib/pricing";
import { Amount, OptionFields, useChoice } from "@/components/ProductOptions";
import { useCart } from "@/stores/cart.store";

export function Buy({ p }: { p: Product }) {
  const choice = useChoice(p);
  const [added, setAdded] = useState(false);
  const add = useCart((s) => s.add);

  return (
    <>
      <p className="mt-3 text-[28px] font-extrabold text-berry tabular-nums">
        {naira(choice.price)}
        {choice.usualPrice !== undefined && (
          <del className="ml-2.5 text-lg font-semibold text-cocoa/70">
            <span className="sr-only">Usual price </span>
            {naira(choice.usualPrice)}
          </del>
        )}
        {choice.size && (
          <small className="ml-2 text-sm font-semibold text-cocoa">
            {choice.size.label}
          </small>
        )}
      </p>
      <OptionFields p={p} choice={choice} />
      <div className="buy-bar mt-5.5 flex gap-3">
        {p.available ? (
          <>
            <Amount choice={choice} />
            <button
              type="button"
              onClick={() => {
                add(choice.line());
                setAdded(true);
                toast.success(`${choice.qty} × ${p.name} added to your bag`);
              }}
              className="btn min-h-13 flex-1 bg-cocoa text-base text-white tabular-nums"
            >
              Add to bag, {naira(choice.price * choice.qty)}
            </button>
          </>
        ) : (
          <button
            disabled
            className="btn min-h-13 flex-1 bg-cocoa text-base text-white"
          >
            Sold out
          </button>
        )}
      </div>
      <div role="status">
        {added && (
          <p className="mt-3 flex min-h-11 items-center justify-between gap-3 rounded-2xl bg-[#DDF0C8] px-4 font-bold">
            Added to your bag.
            <Link
              href="/cart"
              className="inline-flex min-h-11 items-center underline underline-offset-4"
            >
              View bag
            </Link>
          </p>
        )}
      </div>
    </>
  );
}
