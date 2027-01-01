import type { Metadata } from "next";
import { DealsAdmin } from "./DealsAdmin";

export const metadata: Metadata = { title: "Deals" };

export default function Page() {
  return <DealsAdmin />;
}
