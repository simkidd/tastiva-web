import type { Metadata } from "next";
import { Suspense } from "react";
import { OrdersAdmin } from "./OrdersAdmin";

export const metadata: Metadata = { title: "Orders" };

export default function Page() {
  return (
    <Suspense>
      <OrdersAdmin />
    </Suspense>
  );
}
