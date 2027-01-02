import type { Metadata } from "next";
import Link from "next/link";
import { OrderView } from "@/components/OrderView";

export const metadata: Metadata = {
  title: "Your order",
  robots: { index: false },
};

export default async function AccountOrderDetailPage({
  params,
}: {
  params: Promise<{ number: string }>;
}) {
  return (
    <>
      <Link href="/account/orders" className="inline-flex min-h-11 items-center justify-self-start font-bold underline underline-offset-4">
        Back to orders
      </Link>
      <OrderView number={(await params).number} />
    </>
  );
}
