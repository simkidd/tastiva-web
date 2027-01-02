"use client";
import Link from "next/link";
import { useEffect, useState, type CSSProperties } from "react";
import type { Shelf } from "@/lib/shelves";
import { ProductTile, TileGrid } from "./ProductTile";
import { useCurrentInView } from "./useCurrentInView";

const grid =
  "grid grid-cols-2 gap-3 md:gap-3.5 max-lg:[&:has(>:last-child:nth-child(odd))>:first-child]:col-span-2 max-lg:[&:has(>:last-child:nth-child(odd))>:first-child>a]:aspect-[1.35] md:max-lg:[&:has(>:last-child:nth-child(odd))>:first-child>a]:aspect-[2]";

function Layout({ shelf: { id, items } }: { shelf: Shelf }) {
  // One big photo with three smaller products beside it.
  if (id === "lunch" && items.length >= 4)
    return (
      <div
        className={`${grid} lg:auto-rows-fr lg:grid-cols-[1.15fr_1fr]`}
        style={{ "--photo": "190px" } as CSSProperties}
      >
        {items.map((p, i) => (
          <ProductTile
            key={p.slug}
            p={p}
            layout={i ? "row" : "big"}
            className={i ? "" : "lg:row-span-3"}
          />
        ))}
      </div>
    );
  if (id === "cold" && items.length === 4)
    return (
      <div className={`${grid} lg:grid-cols-[1.75fr_1fr_1fr_1fr]`}>
        {items.map((p, i) => (
          <ProductTile key={p.slug} p={p} layout={i ? "fill" : "big"} />
        ))}
      </div>
    );
  if (id === "share" && items.length === 3)
    return (
      <div className={`${grid} lg:grid-cols-[1fr_1fr_1.9fr]`}>
        {items.map((p, i) => (
          <ProductTile
            key={p.slug}
            p={p}
            layout={i ? "fill" : "big"}
            className={i ? "" : "lg:order-last"}
          />
        ))}
      </div>
    );
  if (id === "bite" || id === "kitchen")
    return (
      <div
        className={`${grid} ${id === "bite" ? "lg:grid-cols-3" : "lg:grid-cols-2"}`}
        style={id === "bite" ? ({ "--photo": "118px" } as CSSProperties) : {}}
      >
        {items.map((p) => (
          <ProductTile key={p.slug} p={p} layout="row" />
        ))}
      </div>
    );
  return <TileGrid items={items} />;
}

/** The shop's front page: the menu in sections, with links that jump to each. */
export function Shelves({ shelves }: { shelves: Shelf[] }) {
  const [current, setCurrent] = useState(shelves[0]?.id);

  const links = useCurrentInView<HTMLDivElement>(current);

  useEffect(() => {
    // The current section is the last one to pass a line near the top of the screen.
    const watch = new IntersectionObserver(
      () => {
        const passed = shelves.filter(
          ({ id }) =>
            (document.getElementById(id)?.getBoundingClientRect().top ?? 0) <=
            innerHeight * 0.31,
        );
        setCurrent((passed.at(-1) ?? shelves[0])?.id);
      },
      { rootMargin: "-30% 0px -69% 0px" },
    );
    for (const { id } of shelves) {
      const section = document.getElementById(id);
      if (section) watch.observe(section);
    }
    return () => watch.disconnect();
  }, [shelves]);

  return (
    <>
      <nav
        aria-label="Sections"
        className="sticky top-0 z-20 border-b border-cocoa/12 bg-cream lg:top-(--header)"
      >
        <div
          ref={links}
          className="no-scrollbar relative mx-auto flex max-w-6xl gap-1 overflow-x-auto px-3 py-2 md:px-6"
        >
          {shelves.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              aria-current={s.id === current ? "true" : undefined}
              className="flex min-h-11 shrink-0 items-center rounded-full px-3.5 text-[15px] font-bold whitespace-nowrap hover:bg-[#F3EBE8] aria-[current]:bg-cocoa aria-[current]:text-white md:px-4"
            >
              {s.short}
            </a>
          ))}
        </div>
      </nav>
      <div className="mx-auto max-w-6xl px-4 pb-16 md:px-6">
        {shelves.map((s) => (
          <section
            key={s.id}
            id={s.id}
            className="scroll-mt-7 pt-10 max-lg:scroll-mt-9 lg:scroll-mt-39 lg:pt-13"
          >
            <h2 className="text-[34px] md:text-[40px]">{s.title}</h2>
            <p className="mt-2 mb-4 md:mb-5">{s.line}</p>
            <Layout shelf={s} />
          </section>
        ))}
        <p className="mt-11 text-center">
          <Link
            href="/products"
            className="btn border border-cocoa/12 bg-white hover:bg-stone"
          >
            See everything as a list
          </Link>
        </p>
      </div>
    </>
  );
}
