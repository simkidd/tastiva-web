"use client";
import Image from "next/image";
import Link from "next/link";
import { getCartItemImage } from "@/lib/catalog";
import { naira, subtotal } from "@/lib/pricing";
import { useCart, useCartReady } from "@/stores/cart.store";
import { FreeDelivery } from "@/components/FreeDelivery";
import { card, PageHead } from "@/components/ui";

export function CartView() {
  const ready = useCartReady();
  const { lines, setQty, clear } = useCart();
  const itemCount = lines.reduce((n, l) => n + l.qty, 0);

  if (!ready) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <div className={`${card} animate-pulse space-y-4 py-12 text-center`}>
          <p className="text-sm font-bold text-cocoa/60">Loading your bag…</p>
        </div>
      </div>
    );
  }

  if (!lines.length) {
    return (
      <>
        <PageHead
          title="Your bag"
          sub="Check it, then check out."
          art="bag"
          slim
        />
        <div className="mx-auto max-w-xl px-4 py-12 text-center sm:px-6">
          <div className={`${card} space-y-4 py-10`}>
            <h2 className="text-3xl sm:text-4xl">Your bag is empty</h2>
            <p className="text-sm text-cocoa/70">
              Add fresh produce, hot meals, chilled sips or sweet treats to get
              started.
            </p>
            <div className="pt-2">
              <Link
                href="/shop"
                className="btn btn-lg bg-pink text-white hover:bg-pink/90"
              >
                Start shopping
              </Link>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHead
        title="Your bag"
        sub={`${itemCount} ${itemCount === 1 ? "item" : "items"} ready for checkout.`}
        art="bag"
        slim
      />
      <div className="mx-auto grid max-w-5xl items-start gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-3">
          {lines.map((l) => {
            const img = getCartItemImage(l.slug);
            return (
              <div
                key={l.key}
                className="flex flex-col justify-between gap-4 rounded-3xl border border-cocoa/10 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:p-5"
              >
                <div className="flex items-center gap-4">
                  <div className="relative size-20 shrink-0 overflow-hidden rounded-2xl bg-stone">
                    {img ? (
                      <Image
                        src={img}
                        alt={l.name}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="grid h-full place-items-center bg-mango/30 font-display text-xl text-cocoa">
                        {l.name.slice(0, 1)}
                      </div>
                    )}
                  </div>
                  <div className="space-y-1">
                    <h2 className="text-xl sm:text-2xl">{l.name}</h2>
                    {l.options && (
                      <p className="text-xs font-medium text-cocoa/65">
                        {l.options}
                      </p>
                    )}
                    <p className="font-display text-xl text-pink">
                      {naira(l.unitPrice * l.qty)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <div className="inline-flex items-center rounded-xl border border-cocoa/15 bg-stone p-1">
                    <button
                      type="button"
                      aria-label={`Decrease ${l.name}`}
                      onClick={() => setQty(l.key, l.qty - 1)}
                      className="grid size-9 place-items-center rounded-lg bg-white font-bold text-cocoa shadow-2xs hover:bg-mango/30"
                    >
                      −
                    </button>
                    <span className="min-w-9 text-center text-sm font-bold">
                      {l.qty}
                    </span>
                    <button
                      type="button"
                      aria-label={`Increase ${l.name}`}
                      onClick={() => setQty(l.key, l.qty + 1)}
                      className="grid size-9 place-items-center rounded-lg bg-white font-bold text-cocoa shadow-2xs hover:bg-mango/30"
                    >
                      +
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setQty(l.key, 0)}
                    className="btn btn-sm text-cocoa/65 underline underline-offset-4 hover:text-pink"
                  >
                    Remove
                  </button>
                </div>
              </div>
            );
          })}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <Link
              href="/shop"
              className="text-sm font-bold text-cocoa underline underline-offset-4 hover:text-pink"
            >
              ← Continue shopping
            </Link>
            <button
              type="button"
              onClick={clear}
              className="text-sm font-bold text-cocoa/60 underline underline-offset-4 hover:text-pink"
            >
              Clear bag
            </button>
          </div>
        </div>

        <div className="drop-shadow-[0_3px_6px_rgba(57,36,45,0.14)] lg:sticky lg:top-24">
          <aside
            className={`${card} receipt-edge space-y-4 shadow-none rounded-b-none`}
          >
            <h2 className="text-2xl sm:text-3xl">Summary</h2>
            <div className="space-y-2 border-y border-cocoa/10 py-3 text-sm">
              <p className="flex justify-between">
                <span className="text-cocoa/70">Items ({itemCount})</span>
                <b>{naira(subtotal(lines))}</b>
              </p>
              <p className="flex justify-between">
                <span className="text-cocoa/70">Delivery</span>
                <span className="text-cocoa/65">Calculated next</span>
              </p>
            </div>
            <p className="flex items-baseline justify-between font-display text-3xl">
              <span>Subtotal</span>
              <span className="text-pink">{naira(subtotal(lines))}</span>
            </p>
            <FreeDelivery total={subtotal(lines)} />
            <Link
              href="/checkout"
              className="btn btn-lg w-full bg-pink text-white hover:bg-pink/90"
            >
              Go to checkout →
            </Link>
          </aside>
        </div>
      </div>
    </>
  );
}
