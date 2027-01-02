"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useOfferDiscount, useOffers } from "@/hooks/useOffers";
import type { Offers } from "@/lib/offers";
import type { Discount } from "@/lib/pricing";
import { PromoCard } from "./PromoCard";

const KEY = "tastiva-promo-seen"; // holds the code of the offer that was closed
const COOKIE_KEY = "tastiva-cookies"; // set by CookieBanner once answered
const SCROLL_PX = 400;
// Pages where it would interrupt someone paying or filling in a form.
const quiet = ["/cart", "/checkout", "/contact", "/bespoke", "/payment", "/order"];

// Before staff could change the code, a closed offer was saved as "1".
const seen = (code: string) => {
  const closed = localStorage.getItem(KEY);
  return closed === code || (closed === "1" && code === "TASTE10");
};

// True while a menu, search or bag is open, or someone is typing.
const isBusy = () =>
  !!document.querySelector('dialog[open], [role="dialog"]') ||
  !!document.activeElement?.matches("input, textarea, select");

export function PromoPopup() {
  const pathname = usePathname();
  const { popup } = useOffers().offers;
  const discount = useOfferDiscount();
  // Kept as it was when it opened, so nothing changes while someone reads it.
  const [shown, setShown] = useState<{
    popup: Offers["popup"];
    discount: Discount;
  } | null>(null);

  useEffect(() => {
    if (!discount) return;
    if (quiet.some((p) => pathname === p || pathname.startsWith(`${p}/`))) return;

    // Opens once the cookie notice is answered and the visitor scrolls down a little.
    let from = window.scrollY;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const stop = () => {
      window.removeEventListener("scroll", onScroll);
      clearTimeout(timer);
    };

    const onScroll = () => {
      try {
        if (seen(discount.code)) return stop();
        if (!localStorage.getItem(COOKIE_KEY)) {
          from = window.scrollY;
          return;
        }
      } catch {
        return stop();
      }
      from = Math.min(from, window.scrollY);
      if (timer || window.scrollY - from < SCROLL_PX) return;
      timer = setTimeout(() => {
        timer = undefined;
        if (isBusy() || window.scrollY - from < SCROLL_PX) return;
        stop();
        setShown({ popup, discount });
      }, 700);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return stop;
  }, [pathname, popup, discount]);

  if (!shown) return null;
  const { code } = shown.discount;

  const dismiss = () => {
    setShown(null);
    try {
      localStorage.setItem(KEY, code);
    } catch {
      // ignore storage errors
    }
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      toast.success(`Code ${code} copied! Apply it at checkout.`);
    } catch {
      toast.info(`Use code ${code} at checkout.`);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-cocoa/60 p-4 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) dismiss();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="promo-title"
        className="relative w-full max-w-md text-cocoa drop-shadow-2xl"
      >
        <PromoCard
          popup={shown.popup}
          discount={shown.discount}
          close={
              <button
                type="button"
                aria-label="Close offer"
                onClick={dismiss}
                className="absolute top-3.5 right-3.5 z-10 grid size-9 place-items-center rounded-full border border-white/25 bg-cocoa/35 text-white hover:bg-cocoa/60 cursor-pointer"
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
          }
          copy={
            <button
              type="button"
              onClick={copyCode}
              className="btn btn-sm border border-cocoa/15 bg-stone text-cocoa hover:bg-mango/35"
            >
              Copy
            </button>
          }
          actions={
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={dismiss}
                className="btn border border-cocoa/15 bg-white text-cocoa/75 hover:bg-stone"
              >
                Maybe later
              </button>
              <Link
                href="/shop"
                onClick={dismiss}
                className="btn bg-pink text-white hover:bg-pink/90"
              >
                Shop now →
              </Link>
            </div>
          }
        />
      </div>
    </div>
  );
}
