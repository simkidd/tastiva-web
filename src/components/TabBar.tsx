"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

const icons = {
  home: <path d="M4 11 12 4l8 7v9h-5.5v-5.5h-5V20H4Z" />,
  shop: (
    <path d="M4 12h16a8 8 0 0 1-16 0ZM8.5 20.5h7M9 8.5c0-2 1.5-2 1.5-4M14 8.5c0-2 1.5-2 1.5-4" />
  ),
  search: <path d="M17.5 11a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0ZM16 16l4.5 4.5" />,
  bag: <path d="M5 8h14l1.2 12.5H3.8ZM8.5 11V7a3.5 3.5 0 0 1 7 0v4" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
};

const tab =
  "group flex min-h-[54px] cursor-pointer flex-col items-center gap-px rounded-xl text-xs font-bold text-[#6b5760] aria-[current]:text-cocoa";

function Icon({
  name,
  children,
}: {
  name: keyof typeof icons;
  children?: ReactNode;
}) {
  return (
    <span className="relative grid h-[33px] w-[54px] place-items-center rounded-full transition-colors group-aria-[current]:bg-mango">
      <svg
        width="25"
        height="25"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {icons[name]}
      </svg>
      {children}
    </span>
  );
}

/** Main navigation on phones and tablets, fixed to the bottom of the screen. */
export function TabBar({
  bagCount,
  onSearch,
  onMenu,
}: {
  bagCount: number;
  onSearch: () => void;
  onMenu: () => void;
}) {
  const pathname = usePathname();
  const under = (...paths: string[]) =>
    paths.some((p) => pathname === p || pathname.startsWith(`${p}/`))
      ? "page"
      : undefined;

  return (
    <nav aria-label="Main" className="tab-bar lg:hidden">
      <div className="mx-auto grid max-w-xl grid-cols-5">
        <Link
          href="/"
          className={tab}
          aria-current={pathname === "/" ? "page" : undefined}
        >
          <Icon name="home" />
          Home
        </Link>
        <Link
          href="/shop"
          className={tab}
          aria-current={under("/shop", "/products")}
        >
          <Icon name="shop" />
          Shop
        </Link>
        <button
          type="button"
          className={tab}
          aria-haspopup="dialog"
          onClick={onSearch}
        >
          <Icon name="search" />
          Search
        </button>
        <Link
          href="/cart"
          className={tab}
          aria-label={`Bag, ${bagCount} ${bagCount === 1 ? "item" : "items"}`}
          aria-current={under("/cart", "/checkout")}
        >
          <Icon name="bag">
            {bagCount > 0 && (
              <span
                key={bagCount}
                className="tab-count absolute -top-[3px] right-1.5 h-5 min-w-5 rounded-full bg-berry px-1.5 text-center text-xs leading-5 text-white"
              >
                {bagCount > 99 ? "99+" : bagCount}
              </span>
            )}
          </Icon>
          Bag
        </Link>
        <button
          type="button"
          className={tab}
          aria-haspopup="dialog"
          onClick={onMenu}
        >
          <Icon name="menu" />
          Menu
        </button>
      </div>
    </nav>
  );
}
