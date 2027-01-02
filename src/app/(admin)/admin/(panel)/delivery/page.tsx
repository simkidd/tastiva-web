import type { Metadata } from "next";
import { DeliveryAdmin } from "./DeliveryAdmin";

export const metadata: Metadata = { title: "Delivery and hours" };

export default function Page() {
  return <DeliveryAdmin />;
}
