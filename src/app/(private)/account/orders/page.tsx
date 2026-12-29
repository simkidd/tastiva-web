import type { Metadata } from "next";
import { OrdersView } from "./OrdersView";

export const metadata: Metadata = {
  title: "Order history",
  robots: { index: false },
};

export default function OrdersPage() {
  return <OrdersView />;
}
