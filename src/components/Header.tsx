"use client";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useCart, useCartReady } from "@/stores/cart.store";
import { categories } from "@/lib/catalog";
import { getStorefront } from "@/lib/storefront";
import { Menu } from "./Menu";
import { SearchModal } from "./SearchModal";
import { CartDrawer } from "./CartDrawer";

function DesktopNav() {
  const pathname = usePathname();
  const params = useSearchParams();
  const activeCat = pathname === "/shop" ? params.get("category") : null;
  const isAll = pathname === "/shop" && !activeCat;

  return (
    <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
      <Link
        href="/shop"
        className={`rounded-full px-3.5 py-2 text-sm font-bold transition-colors ${
          isAll ? "bg-cocoa text-white" : "text-cocoa hover:bg-stone"
        }`}
      >
        Shop all
      </Link>
      {categories.map((c) => {
        const active = activeCat === c.slug;
        return (
          <Link
            key={c.slug}
            href={`/shop?category=${c.slug}`}
            className={`rounded-full px-3.5 py-2 text-sm font-bold text-cocoa transition-all ${
              active ? "shadow-xs ring-2 ring-cocoa/20" : "hover:bg-stone"
            }`}
            style={active ? { background: c.tint } : undefined}
          >
            {c.name}
          </Link>
        );
      })}
      <Link
        href="/bespoke"
        className={`rounded-full px-3.5 py-2 text-sm font-bold transition-colors ${
          pathname === "/bespoke" ? "bg-mango text-cocoa" : "text-cocoa/80 hover:bg-stone hover:text-cocoa"
        }`}
      >
        Bespoke
      </Link>
    </nav>
  );
}

export function Header() {
  const ready = useCartReady();
  const count = useCart((s) => s.lines.reduce((n, l) => n + l.qty, 0));
  const bagCount = ready ? count : 0;
  const storefront = useQuery({ queryKey: ["storefront"], queryFn: getStorefront, staleTime: 5 * 60_000 });

  return (
    <header className="sticky top-0 z-40 border-b border-cocoa/10 bg-white/95 backdrop-blur-md">
      <div className="bg-cocoa px-4 py-1.5 text-center text-xs font-medium text-white/90">
        {/* The blank space holds the bar's height while the text loads. */}
        {storefront.data?.settings.announcement ?? "\u00a0"}
      </div>

      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="shrink-0 transition-opacity hover:opacity-85">
          <Image src="/logo.svg" alt="Tastiva home" width={1000} height={508} priority className="h-auto w-28 sm:w-32 lg:w-36" />
        </Link>

        <Suspense fallback={<div className="hidden h-9 lg:block" />}>
          <DesktopNav />
        </Suspense>

        <div className="flex items-center gap-2">
          <SearchModal />

          <Link
            href="/account"
            className="btn btn-sm hidden border border-cocoa/15 bg-white text-cocoa hover:bg-stone lg:inline-flex"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 20c0-3.5 3.6-6 8-6s8 2.5 8 6" />
            </svg>
            <span>Account</span>
          </Link>

          <CartDrawer bagCount={bagCount} />

          <Menu bagCount={bagCount} />
        </div>
      </div>
    </header>
  );
}
