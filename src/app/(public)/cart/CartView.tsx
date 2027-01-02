"use client";
import Link from "next/link";
import { BagLines, useProducts } from "@/components/BagLines";
import { FreeDelivery, useCheckoutConfig } from "@/components/FreeDelivery";
import { Photo } from "@/components/ProductCard";
import { QuickAdd } from "@/components/QuickAdd";
import { card, PageHead } from "@/components/ui";
import { naira, totals } from "@/lib/pricing";
import { goesWith } from "@/lib/shelves";
import { useCart, useCartReady } from "@/stores/cart.store";

export function CartView() {
  const ready = useCartReady();
  const lines = useCart((s) => s.lines);
  const products = useProducts();
  const delivery = useCheckoutConfig().data?.delivery;

  const head = <PageHead title="Your bag" art="bag" slim />;
  if (!ready)
    return (
      <>
        {head}
        <p className="py-16 text-center font-bold">Loading your bag…</p>
      </>
    );
  if (!lines.length)
    return (
      <>
        {head}
        <div className="mx-auto max-w-6xl px-4 py-8 md:px-6">
          <div className={`${card} py-14 text-center`}>
            <h2 className="text-4xl">Nothing here yet</h2>
            <p className="mt-2.5">Lunch is a good place to start.</p>
            <Link href="/shop" className="btn mt-5 bg-berry text-white">
              See the menu
            </Link>
          </div>
        </div>
      </>
    );

  const count = lines.reduce((n, l) => n + l.qty, 0);
  const standard = delivery?.find((d) => d.id === "standard");
  const t = totals(lines, standard);
  const slugs = lines.map((l) => l.slug);
  const last = slugs
    .flatMap((slug) => products?.find((p) => p.slug === slug) ?? [])
    .at(-1);
  const extra =
    products && last && goesWith(last.category, products, slugs)[0];

  return (
    <>
      {head}
      <div className="mx-auto grid max-w-6xl items-start gap-5 px-4 pt-6 pb-16 md:px-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8">
        <div className="grid gap-3.5">
          <FreeDelivery total={t.sub} />
          <BagLines />
          {extra && (
            <div className="flex items-center gap-3.5 rounded-[20px] bg-[#EBD3F5] p-3">
              <Photo
                p={extra}
                sizes="72px"
                className="size-18 shrink-0 rounded-xl"
              />
              <p className="min-w-0 flex-1">
                <b className="block">{extra.name}</b>
                Goes well with your order, {naira(extra.price)}
              </p>
              <QuickAdd
                key={extra.slug}
                p={extra}
                label={`Add ${extra.name}`}
                className="btn shrink-0 bg-cocoa text-white"
              >
                Add
              </QuickAdd>
            </div>
          )}
          <Link
            href="/shop"
            className="inline-flex min-h-11 items-center justify-self-start font-bold underline underline-offset-4"
          >
            Keep shopping
          </Link>
        </div>

        <div className="drop-shadow-[0_3px_6px_rgba(57,36,45,0.14)] lg:sticky lg:top-[calc(var(--header)+1rem)]">
          <aside
            aria-label="Summary"
            className={`${card} receipt-edge shadow-none`}
          >
            <h2 className="text-[28px]">Summary</h2>
            <div className="mt-3.5 tabular-nums *:flex *:justify-between *:gap-4 *:py-1.5">
              <p>
                <span>
                  {count} {count === 1 ? "item" : "items"}
                </span>
                <span>{naira(t.sub)}</span>
              </p>
              {standard && (
                <p>
                  <span>{standard.label}</span>
                  <span>{t.fee ? naira(t.fee) : "Free"}</span>
                </p>
              )}
              <p className="mt-2.5 border-t-2 border-cocoa pt-3.5! text-[22px] font-extrabold">
                <span>{standard ? "Total" : "Subtotal"}</span>
                <span className="text-berry">{naira(t.total)}</span>
              </p>
            </div>
            <Link
              href="/checkout"
              className="btn mt-4 min-h-13 w-full bg-berry text-base text-white"
            >
              Checkout
            </Link>
            <p className="mt-2 text-sm">
              {delivery?.some((d) => d.id === "pickup" && !d.fee)
                ? "Collecting in store is free. Choose it at checkout."
                : "Choose delivery and add a discount code at checkout."}
            </p>
          </aside>
        </div>
      </div>
    </>
  );
}
