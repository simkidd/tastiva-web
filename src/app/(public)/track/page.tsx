import type { Metadata } from "next";
import { card, input, PageHead } from "@/components/ui";
import { OrderView } from "@/components/OrderView";

export const metadata: Metadata = { title: "Track order" };

export default async function Track({
  searchParams,
}: {
  searchParams: Promise<{ number?: string }>;
}) {
  const { number } = await searchParams;

  return (
    <>
      <PageHead
        title="Where’s my order?"
        sub="Follow it from our counter straight to your door."
        eyebrow="Live status"
      />
      <div className="mx-auto max-w-xl space-y-5 px-4 py-8 sm:px-6 sm:py-10">
        <form action="/track" className={`${card} flex flex-col gap-2.5 sm:flex-row`}>
          <input
            name="number"
            required
            defaultValue={number}
            aria-label="Order number"
            placeholder="Enter order number (e.g. TST-…)"
            className={input}
          />
          <button className="btn shrink-0 bg-cocoa text-white hover:bg-cocoa/90">
            Track order
          </button>
        </form>
        {number && <OrderView number={number} />}
      </div>
    </>
  );
}
