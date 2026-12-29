import type { Metadata } from "next";
import { Suspense } from "react";
import { InventoryAdmin } from "./InventoryAdmin";

export const metadata: Metadata = { title: "Inventory" };

export default function Page() {
  return (
    <Suspense>
      <InventoryAdmin />
    </Suspense>
  );
}
