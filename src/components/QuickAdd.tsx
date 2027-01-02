"use client";
import { X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import type { Product } from "@/lib/catalog";
import { naira } from "@/lib/pricing";
import { useCart } from "@/stores/cart.store";
import { Photo } from "./ProductCard";
import { Amount, OptionFields, useChoice } from "./ProductOptions";

/** A button that adds a product, asking for the size and extras first if it has any. */
export function QuickAdd({
  p,
  label,
  className,
  children,
}: {
  p: Product;
  label: string;
  className: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const add = useCart((s) => s.add);
  const hasOptions = p.sizes.length + p.addOns.length > 0;

  return (
    <>
      <button
        type="button"
        aria-label={label}
        aria-haspopup={hasOptions ? "dialog" : undefined}
        className={className}
        onClick={() => {
          if (hasOptions) return setOpen(true);
          add({
            key: p.slug,
            slug: p.slug,
            name: p.name,
            options: "",
            unitPrice: p.price,
            qty: 1,
          });
          toast.success(`${p.name} added to your bag`);
        }}
      >
        {children}
      </button>
      {open && <OptionsDialog p={p} onClose={() => setOpen(false)} />}
    </>
  );
}

function OptionsDialog({ p, onClose }: { p: Product; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const choice = useChoice(p);
  const add = useCart((s) => s.add);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog?.open) dialog?.showModal();
    // The phone's back button changes the page underneath.
    const close = () => dialog?.close();
    window.addEventListener("popstate", close);
    return () => window.removeEventListener("popstate", close);
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={`Choose options for ${p.name}`}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) ref.current.close();
      }}
      className="mx-0 mt-auto mb-0 max-h-[88dvh] w-full max-w-none overflow-auto overscroll-contain rounded-t-3xl bg-white p-0 text-left text-base font-normal text-cocoa backdrop:bg-cocoa/60 md:m-auto md:w-[460px] md:rounded-3xl"
    >
      <div className="px-5 pt-5">
        <div className="flex items-center gap-4">
          <Photo p={p} className="size-23 shrink-0 rounded-2xl" />
          <div className="min-w-0 flex-1">
            <h2 className="text-[28px] wrap-anywhere">{p.name}</h2>
            <p className="mt-1 text-sm">{p.description}</p>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={() => ref.current?.close()}
            className="grid size-11 shrink-0 cursor-pointer place-items-center self-start rounded-xl bg-stone hover:bg-cocoa/10"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <OptionFields p={p} choice={choice} />
        <p className="mt-3 text-sm">
          {p.allergens && <>Contains: {p.allergens}. </>}
          Prepared in a kitchen that handles nuts, dairy, gluten and shellfish.{" "}
          <Link
            href={`/products/${p.slug}`}
            onClick={() => ref.current?.close()}
            className="font-bold underline underline-offset-4"
          >
            Full details
          </Link>
        </p>
      </div>
      <div className="sticky bottom-0 mt-4 flex gap-3 border-t border-cocoa/12 bg-white px-5 pt-3.5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
        <Amount choice={choice} />
        <button
          type="button"
          onClick={() => {
            add(choice.line());
            toast.success(`${choice.qty} × ${p.name} added to your bag`);
            ref.current?.close();
          }}
          className="btn min-h-13 flex-1 bg-berry text-[15px] text-white tabular-nums"
        >
          Add to bag, {naira(choice.price * choice.qty)}
        </button>
      </div>
    </dialog>
  );
}
