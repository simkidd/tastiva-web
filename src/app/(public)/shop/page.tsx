import type { Metadata } from "next";
import { connection } from "next/server";
import { API_URL } from "@/lib/api";
import { listProducts } from "@/lib/catalog";
import { stockShelves } from "@/lib/shelves";
import { Shelves } from "@/components/Shelves";
import { PageHead } from "@/components/ui";

export const metadata: Metadata = { title: "Shop" };

export default async function Shop() {
  // With an API, build the page per visit so staff changes show straight away.
  if (API_URL) await connection();
  const products = await listProducts();
  return (
    <>
      <PageHead
        title="What are you hungry for?"
        sub="Fresh produce, hot meals, chilled sips, bakes and treats."
        foods={["treats", "meals", "sips"]}
        bg="#FFE69B"
        slim
      />
      <Shelves shelves={stockShelves(products)} />
    </>
  );
}
