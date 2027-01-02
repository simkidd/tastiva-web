"use client";
import { useRouter } from "next/navigation";
import { useState, type RefObject } from "react";

const popular = ["Jollof", "Smoothie", "Mango", "Meat pie", "Brownie", "Zobo"];

/** Search box. The header opens it. At the top on phones, clear of the keyboard. */
export function SearchModal({
  ref,
}: {
  ref: RefObject<HTMLDialogElement | null>;
}) {
  const [query, setQuery] = useState("");
  const router = useRouter();

  const close = () => ref.current?.close();

  const go = (q: string) => {
    const trimmed = q.trim();
    close();
    router.push(trimmed ? `/products?q=${encodeURIComponent(trimmed)}` : "/shop");
  };

  return (
    <dialog
      ref={ref}
      aria-label="Search menu"
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
      className="mx-0 mt-0 mb-auto w-full max-w-none rounded-b-3xl border border-cocoa/10 bg-white p-5 lg:m-auto lg:max-w-lg lg:rounded-3xl text-cocoa shadow-xl backdrop:bg-cocoa/60 backdrop:backdrop-blur-xs sm:p-6"
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-2xl">Search menu</h2>
        <button
          type="button"
          aria-label="Close search"
          onClick={close}
          className="grid size-11 place-items-center lg:size-9 rounded-xl border border-cocoa/15 text-cocoa hover:bg-stone cursor-pointer"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          go(query);
        }}
        className="flex gap-2"
      >
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search jollof, smoothies, mangoes…"
          aria-label="Search products"
          enterKeyHint="search"
          className="input min-w-0 flex-1 text-base lg:text-sm"
        />
        <button type="submit" className="btn shrink-0 bg-pink text-white hover:bg-pink/90">
          Search
        </button>
      </form>

      <div className="mt-4">
        <p className="mb-2 text-xs font-bold tracking-wider text-cocoa/55 uppercase">Popular</p>
        <div className="flex flex-wrap gap-2">
          {popular.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => {
                setQuery(term);
                go(term);
              }}
              className="btn btn-sm rounded-full border border-cocoa/15 bg-stone text-cocoa hover:bg-mango/35"
            >
              {term}
            </button>
          ))}
        </div>
      </div>
    </dialog>
  );
}
