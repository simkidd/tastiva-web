import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductEditor } from "../ProductEditor";

export const metadata: Metadata = { title: "Edit product" };

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return (
    <Suspense>
      <ProductEditor slug={slug} />
    </Suspense>
  );
}
