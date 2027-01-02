"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { naira, subtotal } from "@/lib/pricing";
import { useCart, useCartReady } from "@/stores/cart.store";
import { BagLines } from "./BagLines";
import { FreeDelivery } from "./FreeDelivery";

export function CartDrawer({ bagCount }: { bagCount: number }) {
  const [open, setOpen] = useState(false);
  const ready = useCartReady();
  const lines = useCart((s) => s.lines);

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
                <div className="grid gap-3">
                  <BagLines compact />
                </div>
              )}
            </div>

            {lines.length > 0 && (
              <div className="space-y-3 border-t border-cocoa/10 bg-white p-5">
                <div className="flex items-baseline justify-between font-display text-2xl">
                  <span>Subtotal</span>
                  <span className="text-berry">{naira(subtotal(lines))}</span>
                </div>
                <FreeDelivery total={subtotal(lines)} />
                <p className="text-sm">Choose delivery at checkout.</p>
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
                    className="btn bg-berry text-white"
                  >
                    Checkout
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
