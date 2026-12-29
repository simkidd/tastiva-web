import type { Metadata } from "next";
import { InventoryAdmin } from "./InventoryAdmin";

export const metadata: Metadata = { title: "Inventory" };

export default function Page() {
  return <InventoryAdmin />;
}
