"use client";
import Image from "next/image";
import Link from "next/link";
import { Suspense, useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useCart, useCartReady } from "@/stores/cart.store";
import { categories } from "@/lib/catalog";
import { getStorefront } from "@/lib/storefront";
import { Menu } from "./Menu";
import { SearchModal } from "./SearchModal";
import { CartDrawer } from "./CartDrawer";
import { TabBar } from "./TabBar";

function DesktopNav() {
  const pathname = usePathname();
  const params = useSearchParams();
  const activeCat = pathname === "/products" ? params.get("category") : null;
  const isAll =
    pathname === "/shop" || (pathname === "/products" && !activeCat);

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
            href={`/products?category=${c.slug}`}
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
  const menu = useRef<HTMLDialogElement>(null);
  const search = useRef<HTMLDialogElement>(null);
  const openSearch = () => {
    search.current?.showModal();
    // In the same tap, or an iPhone won't bring up the keyboard.
    search.current?.querySelector("input")?.focus();
  };

  // The phone's back button changes the page underneath, so close these too.
  useEffect(() => {
    const close = () => {
      menu.current?.close();
      search.current?.close();
    };
    window.addEventListener("popstate", close);
    return () => window.removeEventListener("popstate", close);
  }, []);

  return (
    <>
      <header className="relative z-40 border-b border-cocoa/10 bg-white/95 backdrop-blur-md lg:sticky lg:top-0">
        <div className="bg-cocoa px-4 py-1.5 text-center text-xs font-medium text-white/90">
          {/* The blank space holds the bar's height while the text loads. */}
          {storefront.data?.settings.announcement ?? "\u00a0"}
        </div>

        <div className="mx-auto flex min-h-15 max-w-6xl items-center justify-center gap-3 px-4 py-1 sm:px-6 lg:justify-between lg:py-3">
          <Link href="/" className="shrink-0 transition-opacity hover:opacity-85">
            <Image src="/logo.svg" alt="Tastiva home" width={1000} height={508} priority className="h-auto w-27 lg:w-36" />
          </Link>

          <Suspense fallback={<div className="hidden h-9 lg:block" />}>
            <DesktopNav />
          </Suspense>

          <div className="hidden items-center gap-2 lg:flex">
            <button
              type="button"
              aria-label="Search menu"
              onClick={openSearch}
              className="grid size-10 place-items-center rounded-xl border border-cocoa/15 bg-white text-cocoa transition-colors hover:bg-stone cursor-pointer"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
            </button>

            <Link
              href="/account"
              className="btn btn-sm border border-cocoa/15 bg-white text-cocoa hover:bg-stone"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 20c0-3.5 3.6-6 8-6s8 2.5 8 6" />
              </svg>
              <span>Account</span>
            </Link>

            <CartDrawer bagCount={bagCount} />
          </div>
        </div>
      </header>

      <SearchModal ref={search} />
      <Menu ref={menu} bagCount={bagCount} />
      <TabBar
        bagCount={bagCount}
        onSearch={openSearch}
        onMenu={() => {
          menu.current?.showModal();
          menu.current?.querySelector("nav")?.scrollTo(0, 0);
        }}
      />
    </>
  );
}
