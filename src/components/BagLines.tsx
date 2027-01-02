"use client";
import { useQuery } from "@tanstack/react-query";
import { Minus, Plus, Trash2 } from "lucide-react";
import Image from "next/image";
import { useRef } from "react";
import { toast } from "sonner";
import { getCartItemImage, listProducts } from "@/lib/catalog";
import { getDeals } from "@/lib/deals";
import { MAX_QTY, naira, type Line } from "@/lib/pricing";
import { useCart } from "@/stores/cart.store";

const keep = { staleTime: 5 * 60_000 };
export const useProducts = () =>
  useQuery({ queryKey: ["products"], queryFn: () => listProducts(), ...keep }).data;

/** Finds the photo of anything in the bag, including products added in the admin. */
function usePhotos() {
  const products = useProducts();
  const deals = useQuery({
    queryKey: ["deals"],
    queryFn: getDeals,
    ...keep,
  }).data;
  return (slug: string) =>
    products?.find((p) => p.slug === slug)?.image ??
    deals?.find((d) => d.slug === slug)?.image ??
    getCartItemImage(slug);
}

/** What is in the bag. `compact` is for the panel that slides out. */
export function BagLines({ compact = false }: { compact?: boolean }) {
  const { lines, setQty, add, clear } = useCart();
  const photo = usePhotos();
  const list = useRef<HTMLUListElement>(null);
  const button =
    "grid size-11 cursor-pointer place-items-center rounded-xl disabled:cursor-default disabled:opacity-50";

  const remove = (gone: Line[], title: string) => {
    // The button just pressed is about to go, so keep the keyboard nearby.
    list.current?.focus();
    if (gone.length === lines.length) clear();
    else gone.forEach((l) => setQty(l.key, 0));
    toast.success(title, {
      action: { label: "Undo", onClick: () => gone.forEach(add) },
    });
  };

  return (
    <>
      <ul
        ref={list}
        tabIndex={-1}
        aria-label="Items in your bag"
        className="grid gap-3 outline-none"
      >
        {lines.map((l) => {
          const src = photo(l.slug);
          return (
            <li
              key={l.key}
              className={`grid grid-cols-[76px_minmax(0,1fr)] items-center gap-3 rounded-[20px] border border-[#ECE8EA] bg-white p-3 ${compact ? "" : "sm:grid-cols-[96px_minmax(0,1fr)_auto] sm:gap-4 sm:pr-4"}`}
            >
              <div
                className={`relative grid size-19 place-items-center overflow-hidden rounded-[14px] bg-mango/30 font-display text-2xl ${compact ? "" : "sm:size-24"}`}
              >
                {src ? (
                  <Image src={src} alt="" fill sizes="96px" className="object-cover" />
                ) : (
                  <span aria-hidden="true">{l.name.slice(0, 1)}</span>
                )}
              </div>
              <div className="min-w-0">
                <h3 className={`text-xl wrap-anywhere ${compact ? "" : "sm:text-[23px]"}`}>
                  {l.name}
                </h3>
                {l.options && (
                  <p className="mt-1 text-sm wrap-anywhere">{l.options}</p>
                )}
                <p className="mt-1 font-extrabold text-berry tabular-nums">
                  {naira(l.unitPrice * l.qty)}
                </p>
              </div>
              <span
                className={`col-start-2 inline-flex items-center justify-self-start rounded-xl bg-cocoa font-bold text-white ${compact ? "" : "sm:col-start-auto"}`}
              >
                <button
                  type="button"
                  aria-label={
                    l.qty > 1 ? `One less ${l.name}` : `Remove ${l.name}`
                  }
                  onClick={() =>
                    l.qty > 1
                      ? setQty(l.key, l.qty - 1)
                      : remove([l], `${l.name} removed`)
                  }
                  className={button}
                >
                  {l.qty > 1 ? (
                    <Minus size={18} aria-hidden="true" />
                  ) : (
                    <Trash2 size={18} aria-hidden="true" />
                  )}
                </button>
                <output className="min-w-6 text-center tabular-nums">
                  {l.qty}
                </output>
                <button
                  type="button"
                  aria-label={`One more ${l.name}`}
                  disabled={l.qty >= MAX_QTY}
                  onClick={() => setQty(l.key, l.qty + 1)}
                  className={button}
                >
                  <Plus size={18} aria-hidden="true" />
                </button>
              </span>
            </li>
          );
        })}
      </ul>
      <button
        type="button"
        onClick={() => remove(lines, "Bag cleared")}
        className="min-h-11 cursor-pointer justify-self-start text-sm font-bold underline underline-offset-4"
      >
        Clear bag
      </button>
    </>
  );
}
