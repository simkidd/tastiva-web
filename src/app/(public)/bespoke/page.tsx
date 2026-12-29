import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/ui";
import { BespokeForm } from "./BespokeForm";

export const metadata: Metadata = {
  title: "Bespoke & Custom Orders",
  description: "Custom celebration cakes, office catering, event platters, and curated gift hampers made to order.",
};

const showcases = [
  {
    badge: "48h notice",
    title: "Custom cakes",
    desc: "Multi-tier sponges, custom colour palettes, hand-piped inscriptions, and dietary-friendly bakes.",
    tint: "bg-[#FFDCC4]",
  },
  {
    badge: "Serves 10 – 200+",
    title: "Office & events",
    desc: "Hot jollof trays, suya platters, pastry boxes, and chilled zobo or smoothie bottles for your team.",
    tint: "bg-[#FFE7A3]",
  },
  {
    badge: "Branded ribbon",
    title: "Gift hampers",
    desc: "Fresh seasonal fruit baskets paired with artisan brownies, chin-chin jars, and cold-pressed juices.",
    tint: "bg-[#FFD0E0]",
  },
] as const;

export default function BespokePage() {
  return (
    <>
      <PageHead
        title="Bespoke orders"
        sub="Custom cakes, office spreads, event platters and curated hampers — tailored to your table."
        eyebrow="Made to order"
        tone="bg-mango text-cocoa"
      />

      <div className="mx-auto max-w-5xl space-y-10 px-4 py-8 sm:px-6 sm:py-12">
        <div className="grid gap-4 md:grid-cols-3">
          {showcases.map((s) => (
            <div key={s.title} className={`rounded-3xl p-6 text-cocoa shadow-xs ${s.tint}`}>
              <span className="sticker mb-3 bg-white text-cocoa">{s.badge}</span>
              <h2 className="text-3xl">{s.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-cocoa/80">{s.desc}</p>
            </div>
          ))}
        </div>

        <BespokeForm />

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-cocoa/10 bg-white p-6 shadow-xs">
          <div>
            <h3 className="text-2xl">In a hurry for today?</h3>
            <p className="mt-1 text-sm text-cocoa/70">
              Our ready-to-order Party Boxes and Birthday Cake are available for same-day dispatch.
            </p>
          </div>
          <Link href="/shop?category=bakes" className="btn bg-pink text-white hover:bg-pink/90">
            Browse ready menu →
          </Link>
        </div>
      </div>
    </>
  );
}
