import type { ReactNode } from "react";
import type { Offers } from "@/lib/offers";
import { naira, type Discount } from "@/lib/pricing";

/** The offer ticket: the popup, and its preview in the admin. The amounts come from the code itself. */
export function PromoCard({
  popup,
  discount,
  close,
  copy,
  actions,
}: {
  popup: Offers["popup"];
  discount: Discount;
  close?: ReactNode;
  copy?: ReactNode;
  actions: ReactNode;
}) {
  return (
    <>
      <div className="pagehead-doodle ticket-top-cut rounded-t-3xl bg-pink px-6 py-7 text-center text-white">
        {close}
        <div className="relative z-10 wrap-anywhere">
          {popup.label && (
            <span className="sticker mb-2 bg-mango text-cocoa">
              {popup.label}
            </span>
          )}
          <h2 id="promo-title" className="text-4xl text-balance sm:text-5xl">
            {popup.title}
          </h2>
          <p className="mt-2 text-sm text-white/90">
            {popup.text}
            {discount.minimum > 0 &&
              ` On orders from ${naira(discount.minimum)}.`}
          </p>
        </div>
      </div>

      <div className="ticket-bottom-cut space-y-4 rounded-b-3xl border-t-2 border-dashed border-cocoa/20 bg-white p-6 text-center">
        <div>
          <p className="text-xs font-bold tracking-wider text-cocoa/70 uppercase">
            Use code at checkout
          </p>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
            <code className="max-w-full rounded-xl border-2 border-dashed border-cocoa/25 bg-mango/25 px-4 py-2 font-display text-2xl font-bold tracking-wider wrap-anywhere text-cocoa">
              {discount.code}
            </code>
            {copy}
          </div>
        </div>
        {actions}
      </div>
    </>
  );
}
