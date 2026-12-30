import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { categories, getProduct } from "@/lib/catalog";
import { ProductGallery } from "@/components/ProductGallery";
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
  const cat = categories.find((c) => c.slug === p.category);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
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

      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-xs font-bold text-cocoa/60 uppercase">
        <Link href="/shop" className="hover:text-cocoa">
          Shop
        </Link>
        <span aria-hidden="true">/</span>
        <Link href={`/shop?category=${p.category}`} className="hover:text-cocoa">
          {cat?.name ?? p.category}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-cocoa">{p.name}</span>
      </nav>

      <div className="grid items-start gap-8 md:grid-cols-2 lg:gap-12">
        <div className="relative rounded-3xl border border-cocoa/10 bg-white p-3 shadow-xs">
          <ProductGallery p={p} />
          {p.badge && (
            <span className="absolute top-6 left-6 rounded-full bg-cocoa px-3 py-1 text-xs font-bold tracking-wide text-white uppercase">
              {p.badge}
            </span>
          )}
        </div>

        <div className="space-y-5">
          <div>
            <span
              className="inline-block rounded-full px-3 py-1 text-xs font-bold tracking-wider text-cocoa uppercase"
              style={{ background: cat?.tint ?? "#F7F5F6" }}
            >
              {cat?.name ?? p.category}
            </span>
            <h1 className="mt-3 text-4xl sm:text-5xl md:text-6xl">{p.name}</h1>
            <p className="mt-3 text-base leading-relaxed text-cocoa/80">{p.description}</p>
          </div>

          <Buy key={p.slug} p={p} />

          <div className="rounded-2xl border border-cocoa/10 bg-stone p-4 text-xs leading-relaxed text-cocoa/75">
            {p.ingredients && (
              <p className="mb-2">
                <b className="text-cocoa">Ingredients:</b> {p.ingredients}
              </p>
            )}
            {p.allergens && (
              <p className="mb-2">
                <b className="text-cocoa">Contains:</b> {p.allergens}
              </p>
            )}
            <b className="text-cocoa">{p.ingredients || p.allergens ? "Allergy note:" : "Ingredients & allergens:"}</b> Prepared in a kitchen that handles nuts, dairy, gluten, and shellfish. Let us know in your order note if you have any food allergy.
          </div>
        </div>
      </div>
    </div>
  );
}
