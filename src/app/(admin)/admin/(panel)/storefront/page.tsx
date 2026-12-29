import type { Metadata } from "next";
import { StorefrontAdmin } from "./StorefrontAdmin";

export const metadata: Metadata = { title: "Storefront" };

export default function Page() {
  return <StorefrontAdmin />;
}
