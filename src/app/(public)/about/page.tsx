import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { PageHead } from "@/components/ui";
import { API_URL } from "@/lib/api";
import { getStorefront } from "@/lib/storefront";

export const metadata: Metadata = { title: "About" };

const photos = [
  ["coconut-rice-1", "Coconut rice and beef", "col-span-2 aspect-[2]"],
  ["mango-1", "A box of mangoes", "aspect-square"],
  ["birthday-cake-1", "A birthday cake", "aspect-square"],
];

export default async function About() {
  if (API_URL) await connection();
  const { address } = (await getStorefront()).settings;

  return (
    <>
      <PageHead
        title="One shop for lunch, fruit and something sweet"
        art="shop"
      />
      <div className="mx-auto grid max-w-6xl items-center gap-7 px-4 pt-9 pb-16 md:px-6 lg:grid-cols-2 lg:gap-11 lg:pt-11">
        {/* Swap these for a photo of the real kitchen or team when there is one. */}
        <div className="grid grid-cols-2 gap-3">
          {photos.map(([name, alt, shape]) => (
            <div
              key={name}
              className={`relative overflow-hidden rounded-3xl bg-[#F3EBE8] ${shape}`}
            >
              <Image
                src={`/images/products/${name}.jpg`}
                alt={alt}
                fill
                sizes="(max-width:1023px) 100vw, 560px"
                loading="eager"
                className="object-cover"
              />
            </div>
          ))}
        </div>
        <div className="max-w-[48ch] text-lg">
          <h2 className="text-[34px] md:text-[44px]">Three stops, now one</h2>
          <p className="mt-3.5">
            Lunch, the fruit run and something sweet usually mean three stops.
            Tastiva brings them together in one bag.
          </p>
          <p className="mt-3.5">Everything leaves from our kitchen at {address}.</p>
          <Link href="/shop" className="btn mt-6 bg-berry text-white">
            See the menu
          </Link>
        </div>
      </div>
    </>
  );
}
