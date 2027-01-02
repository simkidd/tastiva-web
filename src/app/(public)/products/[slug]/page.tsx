import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { categories, getProduct, listProducts } from "@/lib/catalog";
import { getCheckoutConfig } from "@/lib/orders";
import { naira } from "@/lib/pricing";
import { goesWith } from "@/lib/shelves";
import { ProductGallery } from "@/components/ProductGallery";
import { RuleText } from "@/components/RuleText";
import { ProductTile } from "@/components/ProductTile";
import { Buy } from "./Buy";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  return p
    ? { title: p.name, description: p.description, openGraph: { title: p.name, description: p.description } }
    : {};
}

export default async function ProductPage({ params }: Props) {
  const p = await getProduct((await params).slug);
  if (!p) notFound();
  const [products, { delivery }] = await Promise.all([
    listProducts(),
    getCheckoutConfig(),
  ]);
  const cat = categories.find((c) => c.slug === p.category);
  const others = goesWith(p.category, products, [p.slug]);
  const standard = delivery.find((d) => d.id === "standard");

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 md:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Product",
            name: p.name,
            description: p.description,
            offers: {
              "@type": "Offer",
              priceCurrency: "NGN",
              price: p.price,
              availability: `https://schema.org/${p.available ? "InStock" : "OutOfStock"}`,
            },
          }).replace(/</g, "\\u003c"),
        }}
      />

      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 pt-3.5 text-sm font-semibold">
        <Link href="/shop" className="inline-flex min-h-11 items-center underline underline-offset-4">
          Shop
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          href={`/products?category=${p.category}`}
          className="inline-flex min-h-11 items-center underline underline-offset-4"
        >
          {cat?.name ?? p.category}
        </Link>
      </nav>

      {/* One block on phones, so the Add to bag bar can stay in view from the top of the page. */}
      <div className="items-start gap-6 md:grid lg:grid-cols-[1.1fr_1fr] lg:gap-11">
        <ProductGallery key={p.slug} p={p} />
        <div className="min-w-0 max-md:contents">
          <h1 className="max-md:mt-5 text-[40px] text-balance wrap-anywhere lg:text-[62px]">{p.name}</h1>
          <p className="mt-3 text-lg">{p.description}</p>
          <Buy key={p.slug} p={p} />
          <div className="mt-6 divide-y divide-cocoa/12 border-y border-cocoa/12 text-[15px] *:py-3.5">
            <p>
              <b className="block">Same-day delivery in Lagos</b>
              Order before <RuleText show="orderBefore" />.
              {standard &&
                ` ${standard.fee ? naira(standard.fee) : "Free"}${standard.fee && standard.freeFrom ? `, or free from ${naira(standard.freeFrom)}` : ""}.`}
            </p>
            {p.ingredients && (
              <p>
                <b className="block">Ingredients</b>
                {p.ingredients}
              </p>
            )}
            <p>
              <b className="block">Allergies</b>
              {p.allergens && `Contains: ${p.allergens}. `}
              Prepared in a kitchen that handles nuts, dairy, gluten and shellfish. Let us know in your order note if
              you have any food allergy.
            </p>
          </div>
        </div>
      </div>

      {others.length > 0 && (
        <section className="pt-10 lg:pt-13">
          <h2 className="mb-5 text-[34px] md:text-[40px]">Goes well with</h2>
          <div className="grid grid-cols-2 gap-3 md:gap-3.5">
            {others.map((o) => (
              <ProductTile key={o.slug} p={o} layout="row" />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
