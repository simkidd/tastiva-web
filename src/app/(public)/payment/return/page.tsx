import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/ui";
import { api, API_URL } from "@/lib/api";
import { PaidBag } from "./PaidBag";

export const metadata: Metadata = {
  title: "Payment",
  robots: { index: false },
};

const results = {
  success: ["Payment confirmed", "Your order is paid for. Thank you."],
  pending: [
    "Payment still pending",
    "Your bank has not confirmed yet. Please do not pay again. Check in a few minutes.",
  ],
  failed: [
    "Payment did not go through",
    "You have not been marked as paid. Your bag is still here, so you can try again.",
  ],
  unknown: [
    "We couldn’t check your payment",
    "Please do not pay again yet. Check again in a few minutes, or contact us.",
  ],
  none: ["No payment to check", "Looking for an order? You can track it here."],
};

export default async function PaymentReturnPage({
  searchParams,
}: {
  searchParams: Promise<{ reference?: string }>;
}) {
  const { reference } = await searchParams;
  let result: keyof typeof results = "none";
  let order = "";

  if (API_URL && reference) {
    try {
      const { data } = await api<{
        status: "success" | "failed" | "pending";
        orderNumber: string;
      }>(`/payments/verify/${encodeURIComponent(reference)}`);
      result = data.status;
      order = data.orderNumber;
    } catch {
      result = "unknown";
    }
  }

  const [title, text] = results[result];
  const again = `/payment/return?reference=${encodeURIComponent(reference ?? "")}`;
  const main = "btn min-h-13 bg-berry text-white";
  const other = "btn min-h-13 border border-cocoa/12 bg-white hover:bg-stone";

  return (
    <>
      <PageHead title={title} sub={text} art="coins" />
      <div className="mx-auto flex max-w-6xl flex-wrap gap-2.5 px-4 pt-8 pb-16 md:px-6">
        {result === "success" && (
          <>
            <PaidBag order={order} />
            <Link href={`/order/${order}`} className={main}>
              View order
            </Link>
          </>
        )}
        {(result === "pending" || result === "unknown") && (
          // A full page load, so the payment is checked again.
          <a href={again} className={main}>
            Check again
          </a>
        )}
        {result === "failed" && (
          <Link href="/checkout" className={main}>
            Try again
          </Link>
        )}
        {result === "none" && (
          <Link href="/track" className={main}>
            Track an order
          </Link>
        )}
        <Link href="/contact" className={other}>
          Get help
        </Link>
      </div>
    </>
  );
}
