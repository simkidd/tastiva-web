import type { Metadata } from "next";
import Link from "next/link";
import { categories } from "@/lib/catalog";
import { PageHead } from "@/components/ui";
import { Shot } from "@/components/Shot";
export const metadata: Metadata = { title: "About" };
export default function About() {
  return (
    <>
      <PageHead title="A little taste of everything." sub="About Tastiva" art="shop" />
      <div className="mx-auto max-w-6xl space-y-10 px-4 py-10">
        <div className="grid items-center gap-8 md:grid-cols-2">
          <div><h2 className="text-5xl text-pink">Why one shop for all of it?</h2><p className="mt-4 text-lg leading-relaxed">Lunch, the fruit run and something sweet usually mean three stops. Tastiva brings them together.</p></div>
          <Shot name="brand" alt="Team at the counter" className="h-80 rounded-t-full rounded-b-3xl bg-[#F7F5F6]" />
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-5">{categories.map((c) => <Link key={c.slug} href={`/products?category=${c.slug}`} className="rounded-3xl p-4 text-center font-display text-3xl font-bold uppercase" style={{ background: c.tint }}><Shot name={`hero-${c.slug}`} alt={`${c.name} photo`} contain className="h-40" />{c.name}</Link>)}</div>
      </div>
    </>
  );
}
