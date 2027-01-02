"use client";
import Link from "next/link";
import {
  NoOrder,
  OrderSteps,
  OrderSummary,
  useOrder,
} from "@/components/OrderView";
import { card, PageHead } from "@/components/ui";
import { progress } from "@/lib/tracking";

/** The page customers land on after ordering. */
export function OrderReceived({ number }: { number: string }) {
  const order = useOrder(number);
  const o = order.data;
  if (!o)
    return (
      <>
        <PageHead title="Your order" art="receipt" />
        <div className="mx-auto max-w-6xl px-4 py-8 md:px-6">
          <NoOrder number={number} order={order} />
        </div>
      </>
    );

  return (
    <>
      <PageHead
        title={
          progress(o).cancelled
            ? "Your order was cancelled"
            : "Thank you. We have your order."
        }
        art="receipt"
      />
      <div className="mx-auto grid max-w-6xl items-start gap-5 px-4 pt-8 pb-16 md:px-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8">
        <section className={card}>
          <p>Your order number</p>
          <h2 className="mt-1.5 text-[40px] leading-none wrap-anywhere">
            {o.number}
          </h2>
          <p className="mt-2">Keep this number. You need it to track your order.</p>
          <OrderSteps order={o} />
        </section>
        <OrderSummary order={o}>
          <Link
            href={`/track?number=${encodeURIComponent(o.number)}`}
            className="btn mt-4 min-h-13 w-full bg-cocoa text-white"
          >
            Track this order
          </Link>
          <Link
            href="/contact"
            className="btn mt-2 min-h-13 w-full border border-cocoa/12 bg-white hover:bg-stone"
          >
            Something wrong? Contact us
          </Link>
        </OrderSummary>
      </div>
    </>
  );
}
