import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/ui";
import { OrderView } from "@/components/OrderView";

export const metadata: Metadata = { title: "Order received", robots: { index: false } };

export default async function OrderPage({ params }: { params: Promise<{ number: string }> }) {
  const { number } = await params;

  return (
    <>
      <PageHead
        title="Order received"
        sub="We’ve received your order and our counters are preparing it now."
        eyebrow="Thank you"
        tone="bg-leaf text-white"
      />
      <div className="mx-auto max-w-xl space-y-5 px-4 py-8 sm:px-6 sm:py-10">
        <OrderView number={number} />
        <div className="text-center">
          <Link href="/shop" className="btn border border-cocoa/15 bg-white text-cocoa hover:bg-stone">
            Continue shopping
          </Link>
        </div>
      </div>
    </>
  );
}
