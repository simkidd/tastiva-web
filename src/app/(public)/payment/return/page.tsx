import type { Metadata } from "next";
import Link from "next/link";
import { api, API_URL } from "@/lib/api";
import { card, PageHead } from "@/components/ui";

export const metadata: Metadata = { title: "Payment status", robots: { index: false } };

export default async function PaymentReturnPage({
  searchParams,
}: {
  searchParams: Promise<{ reference?: string }>;
}) {
  const { reference } = await searchParams;
  let message = "There is no payment to verify.";
  let order = "";

  if (API_URL && reference) {
    try {
      const { data } = await api<{ status: "success" | "failed" | "pending"; orderNumber: string }>(
        `/payments/verify/${encodeURIComponent(reference)}`
      );
      order = data.orderNumber;
      message = {
        success: "Payment confirmed.",
        failed: "Payment failed. You have not been marked as paid.",
        pending: "Payment is still pending. Check again shortly.",
      }[data.status];
    } catch {
      message = "We couldn’t check this payment. Refresh before paying again.";
    }
  }

  return (
    <>
      <PageHead title="Payment status" sub={message} tone="bg-cocoa text-white" />
      <div className="mx-auto max-w-md px-4 py-10 text-center sm:px-6">
        <div className={`${card} space-y-4`}>
          <p className="text-sm text-cocoa/75">{message}</p>
          {order ? (
            <Link className="btn w-full bg-pink text-white hover:bg-pink/90" href={`/order/${order}`}>
              View order
            </Link>
          ) : (
            <Link className="btn w-full bg-cocoa text-white hover:bg-cocoa/90" href="/track">
              Track an order
            </Link>
          )}
        </div>
      </div>
    </>
  );
}
