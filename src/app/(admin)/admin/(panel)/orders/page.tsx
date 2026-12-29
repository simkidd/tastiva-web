import type { Metadata } from "next";
import { OrdersAdmin } from "./OrdersAdmin";

export const metadata: Metadata = { title: "Orders" };

export default function Page() {
  return <OrdersAdmin />;
}
