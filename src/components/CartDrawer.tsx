"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { getCartItemImage } from "@/lib/catalog";
import { naira, subtotal } from "@/lib/pricing";
import { useCart, useCartReady } from "@/stores/cart.store";
import { FreeDelivery } from "./FreeDelivery";

export function CartDrawer({ bagCount }: { bagCount: number }) {
  const [open, setOpen] = useState(false);
  const ready = useCartReady();
  const { lines, setQty, clear } = useCart();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Open bag with ${bagCount} items`}
        className="btn btn-sm bg-pink text-white shadow-xs hover:bg-pink/90"
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 7h12l-1 13H7L6 7Z" />
          <path d="M9 7V5a3 3 0 0 1 6 0v2" />
        </svg>
        <span>Bag</span>
        <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-white/20 px-1.5 py-0.5 text-[11px] font-bold">
          {bagCount}
        </span>
      </button>

      {open &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex justify-end bg-cocoa/60 backdrop-blur-xs"
            onClick={(e) => {
              if (e.target === e.currentTarget) setOpen(false);
            }}
          >
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Your bag"
            className="flex h-dvh w-full max-w-md flex-col bg-cream text-cocoa shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-cocoa/10 bg-white px-5 py-4">
              <div>
                <h2 className="text-2xl">Your bag</h2>
                <p className="text-xs text-cocoa/60">
                  {bagCount} {bagCount === 1 ? "item" : "items"}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close bag"
                onClick={() => setOpen(false)}
                className="grid size-9 place-items-center rounded-xl border border-cocoa/15 bg-white text-cocoa hover:bg-stone cursor-pointer"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {!ready ? (
                <p className="py-12 text-center text-sm font-bold text-cocoa/60">Loading your bag…</p>
              ) : !lines.length ? (
                <div className="flex h-full flex-col items-center justify-center space-y-4 text-center">
                  <div className="grid size-16 place-items-center rounded-3xl bg-blush text-pink">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M6 7h12l-1 13H7L6 7Z" />
                      <path d="M9 7V5a3 3 0 0 1 6 0v2" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-2xl">Your bag is empty</h3>
                    <p className="mt-1 text-sm text-cocoa/65">
                      Add fresh produce, hot meals, chilled sips or sweet treats.
                    </p>
                  </div>
                  <Link
                    href="/shop"
                    onClick={() => setOpen(false)}
                    className="btn bg-pink text-white hover:bg-pink/90"
                  >
                    Start shopping
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {lines.map((l) => {
                    const img = getCartItemImage(l.slug);
                    return (
                      <div
                        key={l.key}
                        className="flex gap-3.5 rounded-2xl border border-cocoa/10 bg-white p-3.5 shadow-2xs"
                      >
                        <div className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-stone">
                          {img ? (
                            <Image src={img} alt={l.name} fill sizes="80px" className="object-cover" />
                          ) : (
                            <div className="grid h-full place-items-center bg-mango/30 font-display text-lg text-cocoa">
                              {l.name.slice(0, 1)}
                            </div>
                          )}
                        </div>

                        <div className="flex flex-1 flex-col justify-between">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h3 className="text-base leading-tight">{l.name}</h3>
                              {l.options && (
                                <p className="mt-0.5 text-xs text-cocoa/60">{l.options}</p>
                              )}
                            </div>
                            <button
                              type="button"
                              aria-label={`Remove ${l.name}`}
                              onClick={() => setQty(l.key, 0)}
                              className="text-xs font-bold text-cocoa/45 hover:text-pink cursor-pointer"
                            >
                              ✕
                            </button>
                          </div>

                          <div className="mt-2 flex items-center justify-between">
                            <div className="inline-flex items-center rounded-lg border border-cocoa/15 bg-stone p-0.5">
                              <button
                                type="button"
                                aria-label={`Decrease ${l.name}`}
                                onClick={() => setQty(l.key, l.qty - 1)}
                                className="grid size-7 place-items-center rounded-md bg-white text-xs font-bold text-cocoa hover:bg-mango/30 cursor-pointer"
                              >
                                −
                              </button>
                              <span className="min-w-7 text-center text-xs font-bold">{l.qty}</span>
                              <button
                                type="button"
                                aria-label={`Increase ${l.name}`}
                                onClick={() => setQty(l.key, l.qty + 1)}
                                className="grid size-7 place-items-center rounded-md bg-white text-xs font-bold text-cocoa hover:bg-mango/30 cursor-pointer"
                              >
                                +
                              </button>
                            </div>
                            <p className="font-display text-lg text-pink">
                              {naira(l.unitPrice * l.qty)}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  <button
                    type="button"
                    onClick={clear}
                    className="pt-1 text-xs font-bold text-cocoa/55 underline underline-offset-4 hover:text-pink cursor-pointer"
                  >
                    Clear bag
                  </button>
                </div>
              )}
            </div>

            {lines.length > 0 && (
              <div className="space-y-3 border-t border-cocoa/10 bg-white p-5">
                <div className="flex items-baseline justify-between font-display text-2xl">
                  <span>Subtotal</span>
                  <span className="text-pink">{naira(subtotal(lines))}</span>
                </div>
                <FreeDelivery total={subtotal(lines)} />
                <p className="text-xs text-cocoa/60">Delivery options calculated at checkout.</p>
                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    href="/cart"
                    onClick={() => setOpen(false)}
                    className="btn border border-cocoa/15 bg-white text-cocoa hover:bg-stone"
                  >
                    View bag
                  </Link>
                  <Link
                    href="/checkout"
                    onClick={() => setOpen(false)}
                    className="btn bg-pink text-white hover:bg-pink/90"
                  >
                    Checkout →
                  </Link>
                </div>
              </div>
            )}
          </aside>
        </div>,
          document.body
        )}
    </>
  );
}
