import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/ui";
import { BespokeForm } from "./BespokeForm";

export const metadata: Metadata = {
  title: "Bespoke & Custom Orders",
  description: "Custom celebration cakes, office catering, event platters, and curated gift hampers made to order.",
};

export default function BespokePage() {
  return (
    <>
      <PageHead
        title="Bespoke orders"
        sub="Custom cakes, office spreads, event platters and curated hampers — tailored to your table."
        art="gift"
        slim
      />

      <div className="mx-auto max-w-6xl space-y-10 px-4 py-5 sm:px-6 md:py-7.5">
        <BespokeForm />

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-cocoa/10 bg-white p-6 shadow-xs">
          <div>
            <h3 className="text-2xl">In a hurry for today?</h3>
            <p className="mt-1 text-sm text-cocoa/70">
              Our ready-to-order Party Boxes and Birthday Cake are available for same-day dispatch.
            </p>
          </div>
          <Link href="/products?category=bakes" className="btn bg-pink text-white hover:bg-pink/90">
            Browse ready menu →
          </Link>
        </div>
      </div>
    </>
  );
}
