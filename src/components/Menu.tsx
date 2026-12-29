"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { categories } from "@/lib/catalog";

export function Menu({ bagCount }: { bagCount: number }) {
  const ref = useRef<HTMLDialogElement>(null);
  const wheelRef = useRef<HTMLElement>(null);
  const pathname = usePathname();

  const links = [
    ["Home", "/"],
    ["Shop all", "/shop"],
    ...categories.map((c) => [c.name, `/shop?category=${c.slug}`] as const),
    ["Bespoke", "/bespoke"],
    [`Your bag (${bagCount})`, "/cart"],
    ["Track order", "/track"],
    ["Account", "/account"],
  ] as const;

  const openMenu = () => {
    ref.current?.showModal();
    if (wheelRef.current) wheelRef.current.scrollTop = 0;
  };

  const closeMenu = () => ref.current?.close();

  return (
    <>
      <button
        type="button"
        aria-label="Open menu"
        onClick={openMenu}
        className="btn btn-sm border border-cocoa/15 bg-white text-cocoa hover:bg-stone lg:hidden"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
        <span className="sr-only">Menu</span>
      </button>

      <dialog
        ref={ref}
        aria-label="Menu"
        onClick={(e) => {
          if (e.target === ref.current) closeMenu();
        }}
        className="menu"
      >
        <div className="pointer-events-none fixed inset-x-0 top-0 z-20 flex items-center justify-between px-4 py-4">
          <Link href="/" onClick={closeMenu} className="pointer-events-auto">
            <Image src="/logo-light.svg" alt="Tastiva" width={1000} height={508} className="h-auto w-28" />
          </Link>
          <button
            type="button"
            aria-label="Close menu"
            onClick={closeMenu}
            className="btn btn-sm pointer-events-auto border border-white/30 bg-cocoa/80 text-white backdrop-blur-xs hover:bg-white/15"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
            Close
          </button>
        </div>

        <nav ref={wheelRef} aria-label="Mobile navigation" className="wheel">
          {links.map(([name, href]) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                onClick={closeMenu}
                className={active ? "text-mango" : "hover:text-mango"}
              >
                {name}
              </Link>
            );
          })}
        </nav>

        <p className="pointer-events-none fixed inset-x-0 bottom-5 z-20 text-center text-xs font-medium tracking-wider text-white/45 uppercase">
          Scroll to browse
        </p>
      </dialog>
    </>
  );
}
