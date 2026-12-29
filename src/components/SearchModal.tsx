"use client";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

const popular = ["Jollof", "Smoothie", "Mango", "Meat pie", "Brownie", "Zobo"];

export function SearchModal() {
  const ref = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const router = useRouter();

  const open = () => {
    ref.current?.showModal();
    setTimeout(() => inputRef.current?.focus(), 40);
  };

  const close = () => ref.current?.close();

  const go = (q: string) => {
    const trimmed = q.trim();
    close();
    router.push(trimmed ? `/shop?q=${encodeURIComponent(trimmed)}` : "/shop");
  };

  return (
    <>
      <button
        type="button"
        aria-label="Search menu"
        onClick={open}
        className="grid size-10 place-items-center rounded-xl border border-cocoa/15 bg-white text-cocoa transition-colors hover:bg-stone cursor-pointer"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
      </button>

      <dialog
        ref={ref}
        aria-label="Search menu"
        onClick={(e) => {
          if (e.target === ref.current) close();
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-3xl border border-cocoa/10 bg-white p-5 text-cocoa shadow-xl backdrop:bg-cocoa/60 backdrop:backdrop-blur-xs sm:p-6"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-2xl">Search menu</h2>
          <button
            type="button"
            aria-label="Close search"
            onClick={close}
            className="grid size-9 place-items-center rounded-xl border border-cocoa/15 text-cocoa hover:bg-stone cursor-pointer"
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
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search jollof, smoothies, mangoes…"
            aria-label="Search products"
            className="input flex-1"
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
    </>
  );
}
