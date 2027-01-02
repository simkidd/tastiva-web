"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

const KEY = "tastiva-cookies";

export function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem(KEY)) setVisible(true);
    } catch {
      // ignore storage errors
    }
  }, []);

  const choose = (value: "all" | "essential") => {
    setVisible(false);
    try {
      localStorage.setItem(KEY, value);
    } catch {
      // ignore storage errors
    }
  };

  if (!visible) return null;

  return (
    <aside
      aria-label="Cookie preferences"
      className="fixed right-4 bottom-[calc(1rem+var(--tab-bar,0px)+var(--above-tabs,0px))] left-4 z-40 mx-auto max-w-md rounded-3xl border border-cocoa/12 bg-white p-4 text-cocoa shadow-xl sm:right-auto sm:left-5 sm:p-5"
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-display text-lg uppercase">Cookies &amp; your bag</p>
            <p className="mt-1 text-xs leading-relaxed text-cocoa/70">
              We use essential browser storage to keep your bag and orders working, plus optional analytics to improve Tastiva.{" "}
              <Link href="/privacy" className="font-bold text-pink underline underline-offset-2">
                Privacy policy
              </Link>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => choose("all")}
            className="btn btn-sm flex-1 bg-cocoa text-white hover:bg-cocoa/90"
          >
            Accept all
          </button>
          <button
            type="button"
            onClick={() => choose("essential")}
            className="btn btn-sm flex-1 border border-cocoa/15 bg-stone text-cocoa hover:bg-cocoa/10"
          >
            Essential only
          </button>
        </div>
      </div>
    </aside>
  );
}
