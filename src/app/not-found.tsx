import type { Metadata } from "next";
import { NotFoundPage } from "@/components/NotFoundPage";
import PublicLayout from "./(public)/layout";

export const metadata: Metadata = { title: "Page not found" };

/** An address that matches nothing has no layout of its own, so this adds the shop's. */
export default function NotFound() {
  return (
    <PublicLayout>
      <NotFoundPage />
    </PublicLayout>
  );
}
