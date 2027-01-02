import Image from "next/image";
import type { ReactNode } from "react";
import type { Category } from "@/lib/catalog";
import { pageArt, type PageArt } from "./page-art";

// Cutouts for the shop headers: real size, and shown height on phones and computers.
const foodArt: Record<Category, [number, number, string]> = {
  fresh: [594, 893, "h-34 -mb-12 self-end md:h-[190px] md:-mb-13"],
  meals: [862, 642, "h-22 md:h-[142px]"],
  sips: [470, 900, "h-26 md:h-[158px]"],
  bakes: [900, 567, "h-18 md:h-[126px]"],
  treats: [830, 825, "h-26 md:h-[158px]"],
};

/** The top of a page. Shop pages show food, every other page its own drawing. */
export function PageHead({
  title,
  sub,
  slim = false,
  ...picture
}: {
  title: string;
  sub?: ReactNode;
  /** Shorter, for pages people come to with a job to do. */
  slim?: boolean;
} & ({ art: PageArt } | { foods: readonly Category[]; bg: string })) {
  const bg = "art" in picture ? pageArt[picture.art].bg : picture.bg;

  return (
    <div
      className={`wave-foot text-cocoa ${slim ? "pt-6.5 pb-11.5" : "pt-7 pb-11.5 md:pt-10 md:pb-15.5"}`}
      style={{ background: bg }}
    >
      <div className="mx-auto flex min-h-21 max-w-6xl items-center gap-3 px-4 sm:px-6 md:min-h-26">
        <div className="min-w-0 flex-1">
          <h1
            className={`text-balance wrap-anywhere ${slim ? "text-4xl md:text-[54px]" : "text-[40px] md:text-[64px]"}`}
          >
            {title}
          </h1>
          {sub && (
            <p className="mt-2.5 max-w-[52ch] text-base wrap-anywhere md:mt-3 md:text-[17px]">
              {sub}
            </p>
          )}
        </div>
        {"art" in picture ? (
          <svg
            viewBox="0 0 160 160"
            stroke="#39242d"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="-my-4 size-24 shrink-0 md:size-[150px]"
          >
            {pageArt[picture.art].drawing}
          </svg>
        ) : (
          <div className="flex shrink-0 items-center gap-1 self-stretch md:gap-4.5">
            {picture.foods.map((slug, i) => {
              const [width, height, size] = foodArt[slug];
              const several = picture.foods.length > 1;
              return (
                <Image
                  key={slug}
                  src={`/images/wheel/${slug}.webp`}
                  alt=""
                  width={width}
                  height={height}
                  sizes="(max-width:767px) 130px, 220px"
                  loading="eager"
                  // Three don't fit beside the words on a phone.
                  className={`w-auto max-w-none drop-shadow-[0_8px_8px_rgb(57_36_45/0.2)] ${size} ${several ? "max-md:h-18" : ""} ${several && i === 0 ? "max-md:hidden" : ""}`}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export const card = "rounded-3xl border border-cocoa/10 bg-white p-5 shadow-xs sm:p-6";
export const input = "min-h-12 w-full rounded-xl border border-cocoa/15 bg-white px-4 py-2.5 text-sm text-cocoa placeholder:text-cocoa/45 transition-colors focus:border-grape focus:outline-none";
