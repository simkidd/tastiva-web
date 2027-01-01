"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

const KEY = "tastiva-promo-seen";
const COOKIE_KEY = "tastiva-cookies"; // set by CookieBanner once answered
const SCROLL_PX = 400;
// Pages where it would interrupt someone paying or filling in a form.
const quiet = ["/cart", "/checkout", "/contact", "/bespoke", "/payment", "/order"];

// True while a menu, search or bag is open, or someone is typing.
const isBusy = () =>
  !!document.querySelector('dialog[open], [role="dialog"]') ||
  !!document.activeElement?.matches("input, textarea, select");

export function PromoPopup() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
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
        if (localStorage.getItem(KEY)) return stop();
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
        setOpen(true);
      }, 700);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return stop;
  }, [pathname]);

  const dismiss = () => {
    setOpen(false);
    try {
      localStorage.setItem(KEY, "1");
    } catch {
      // ignore storage errors
    }
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText("TASTE10");
      toast.success("Code TASTE10 copied! Apply it at checkout.");
    } catch {
      toast.info("Use code TASTE10 at checkout.");
    }
  };

  if (!open) return null;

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
        <div className="pagehead-doodle ticket-top-cut rounded-t-3xl bg-pink px-6 py-7 text-center text-white">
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

          <div className="relative z-10">
            <span className="sticker mb-2 bg-mango text-cocoa">
              Welcome treat
            </span>
            <h2 id="promo-title" className="text-4xl sm:text-5xl">
              10% off your first bag
            </h2>
            <p className="mt-2 text-sm text-white/90">
              On fresh produce, hot meals, chilled sips, bakes &amp; treats from
              ₦5,000.
            </p>
          </div>
        </div>

        <div className="ticket-bottom-cut space-y-4 rounded-b-3xl border-t-2 border-dashed border-cocoa/20 bg-white p-6 text-center">
          <div>
            <p className="text-xs font-bold tracking-wider text-cocoa/55 uppercase">
              Use code at checkout
            </p>
            <div className="mt-2 flex items-center justify-center gap-2">
              <code className="rounded-xl border-2 border-dashed border-cocoa/25 bg-mango/25 px-4 py-2 font-display text-2xl font-bold tracking-wider text-cocoa">
                TASTE10
              </code>
              <button
                type="button"
                onClick={copyCode}
                className="btn btn-sm border border-cocoa/15 bg-stone text-cocoa hover:bg-mango/35"
              >
                Copy
              </button>
            </div>
          </div>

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
        </div>
      </div>
    </div>
  );
}
