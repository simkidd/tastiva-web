import type { Metadata } from "next";
import { OrderReceived } from "./OrderReceived";

export const metadata: Metadata = {
  title: "Your order",
  robots: { index: false },
};

export default async function OrderPage({
  params,
}: {
  params: Promise<{ number: string }>;
}) {
  return <OrderReceived number={decodeURIComponent((await params).number)} />;
}
