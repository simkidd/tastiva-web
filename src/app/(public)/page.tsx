import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { categories, listProducts } from "@/lib/catalog";
import { API_URL } from "@/lib/api";
import { naira } from "@/lib/pricing";
import { getDeals, type Deal } from "@/lib/deals";
import { getCheckoutConfig } from "@/lib/orders";
import { getStorefront } from "@/lib/storefront";
import { AddButton } from "@/components/AddButton";
import { Marquee } from "@/components/Marquee";
import { Shot } from "@/components/Shot";
import { FoodWheel } from "@/components/home/FoodWheel";
import { ProductTile } from "@/components/ProductTile";

const favourites = ["jollof-chicken", "berry-smoothie", "meat-pie", "brownie"];

// Category tiles in order, each with the product whose photo it shows.
const tiles = [
  ["meals", "coconut-rice"],
  ["sips", "berry-smoothie"],
  ["bakes", "cupcakes"],
  ["treats", "parfait"],
  ["fresh", "mango"],
] as const;

// Photos for the standard deals, used until staff upload one.
const dealPhotos: Record<string, string[]> = {
  "deal-lunch": ["coconut-rice", "zobo"],
  "deal-friday": ["jollof-chicken", "parfait"],
  "deal-market": ["mango", "plantain"],
};
const dealTones = [
  "bg-mango text-cocoa",
  "bg-grape text-white",
  "bg-[#DDF0C8] text-cocoa",
];
const bannerTones = [
  "bg-mango text-cocoa",
  "bg-grape text-white",
  "bg-[#DDF0C8] text-cocoa",
  "bg-cocoa text-white",
];

const wrap = "mx-auto max-w-6xl px-4 md:px-6";

function DealPhoto({ deal }: { deal: Deal }) {
  const photos = deal.image ? undefined : dealPhotos[deal.slug];
  if (!photos)
    return (
      <Shot
        name={deal.slug}
        src={deal.image}
        alt=""
        className="h-[220px] bg-white lg:h-[190px]"
      />
    );
  return (
    <div className="grid h-[220px] grid-cols-2 lg:h-[190px]">
      {photos.map((slug) => (
        <div key={slug} className="relative">
          <Image
            src={`/images/products/${slug}-1.jpg`}
            alt=""
            fill
            sizes="(max-width:1023px) 50vw, 190px"
            className="object-cover"
          />
        </div>
      ))}
    </div>
  );
}

const dealLine = (d: Deal) => ({
  key: d.slug,
  slug: d.slug,
  name: d.name,
  options: "Bundle",
  unitPrice: d.price,
});

export default async function Home() {
  // With an API, build the page per visit so staff changes show straight away.
  if (API_URL) await connection();
  const [items, { banners }, bundles, { delivery }] = await Promise.all([
    listProducts(),
    getStorefront(),
    getDeals(),
    getCheckoutConfig(),
  ]);
  const deals = bundles.filter((d) => d.kind === "DEAL");
  const parties = bundles.filter((d) => d.kind === "PARTY");
  const fresh = items.filter((p) => p.category === "fresh").slice(0, 2);
  const best = favourites.flatMap(
    (slug) => items.find((p) => p.slug === slug) ?? [],
  );
  const standard = delivery.find((d) => d.id === "standard");

  return (
    <>
      <FoodWheel>
        <Marquee />
      </FoodWheel>

      <div className={wrap}>
        <div className="grid gap-x-8 gap-y-2.5 border-b border-cocoa/12 pt-11 pb-5 text-sm md:grid-cols-3 md:pt-13">
          <p>
            <b className="block text-base">Order before 7:00 PM</b>
            for same-day delivery
          </p>
          {standard && (
            <p>
              <b className="block text-base">
                {standard.fee
                  ? `${naira(standard.fee)} delivery`
                  : "Free delivery"}
              </b>
              {standard.fee > 0 && standard.freeFrom
                ? `free from ${naira(standard.freeFrom)}`
                : standard.eta}
            </p>
          )}
          <p>
            <b className="block text-base">Six areas in Lagos</b>
            Lekki, VI, Ikoyi, Surulere, Yaba and Ikeja
          </p>
        </div>

        {banners.length > 0 && (
          <section
            aria-label="Offers"
            className="grid gap-3.5 pt-9 md:grid-cols-2"
          >
            {banners.map((b, i) => (
              <Link
                key={b.id}
                href={b.link}
                className={`rounded-3xl p-6 transition-transform hover:-translate-y-1 last:odd:md:col-span-2 sm:p-8 ${bannerTones[i % bannerTones.length]}`}
              >
                <h2 className="text-4xl break-words md:text-5xl">{b.title}</h2>
                {b.text && <p className="mt-2 break-words">{b.text}</p>}
              </Link>
            ))}
          </section>
        )}

        <nav
          aria-label="Categories"
          className="grid grid-cols-6 gap-2.5 pt-9 md:grid-cols-5 md:gap-3"
        >
          {tiles.map(([slug, photo], i) => {
            const c = categories.find((x) => x.slug === slug)!;
            return (
              <Link
                key={slug}
                href={`/products?category=${slug}`}
                className={`group relative block aspect-square overflow-hidden rounded-[18px] md:col-span-1 md:aspect-[1/1.12] md:rounded-3xl ${i < 2 ? "col-span-3" : "col-span-2"}`}
                style={{ background: c.tint }}
              >
                <span className="absolute inset-x-0 top-0 h-[88%] mask-[linear-gradient(#000_74%,transparent)]">
                  <Image
                    src={`/images/products/${photo}-1.jpg`}
                    alt=""
                    fill
                    sizes="(max-width:767px) 50vw, 220px"
                    className="object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none"
                  />
                </span>
                <span className="absolute bottom-2.5 left-3 font-display text-[22px] leading-none font-bold uppercase [font-stretch:75%] md:bottom-3.5 md:left-4.5 md:text-[28px]">
                  {c.name}
                </span>
              </Link>
            );
          })}
        </nav>

        {best.length > 0 && (
          <section className="pt-10 md:pt-13">
            <h2 className="text-[34px] md:text-[40px]">Best sellers</h2>
            <p className="mt-2 mb-4 md:mb-5">A good place to start.</p>
            <div className="grid grid-cols-2 gap-3 md:gap-3.5 lg:grid-cols-4">
              {best.map((p) => (
                <ProductTile key={p.slug} p={p} />
              ))}
            </div>
          </section>
        )}
      </div>

      {fresh.length > 0 && (
        <section className="wave-band mt-11 bg-[#DDF0C8] pt-14 pb-17 md:mt-16">
          <div
            className={`${wrap} grid grid-cols-2 items-center gap-3 md:gap-3.5 lg:grid-cols-4`}
          >
            <div className="relative col-span-2 flex min-h-[190px] flex-col items-start justify-center self-stretch lg:min-h-[380px]">
              <h2 className="relative z-1 max-w-[5em] text-[44px] lg:text-[64px]">
                From the market
              </h2>
              <p className="relative z-1 mt-3 mb-5 max-w-[10em] lg:max-w-[13em] lg:text-lg">
                Ripe and ready to eat.
              </p>
              <Link
                href="/products?category=fresh"
                className="btn relative z-1 bg-cocoa text-white"
              >
                Shop fresh
              </Link>
              <Image
                src="/images/wheel/fresh.webp"
                alt=""
                width={594}
                height={893}
                sizes="(max-width:1023px) 160px, 300px"
                className="absolute -right-1 -bottom-11 h-[236px] w-auto max-w-none lg:right-4.5 lg:-bottom-20 lg:h-[440px]"
              />
            </div>
            {fresh.map((p) => (
              <ProductTile key={p.slug} p={p} />
            ))}
          </div>
        </section>
      )}

      <div className={`${wrap} pb-16`}>
        {deals.length > 0 && (
          <section id="deals" className="scroll-mt-28 pt-12 md:pt-14">
            <h2 className="text-[34px] md:text-[40px]">Deals</h2>
            <p className="mt-2 mb-4 md:mb-5">
              Put together for you, at one price.
            </p>
            <div className="grid gap-3.5 lg:grid-cols-3">
              {deals.map((d, i) => {
                const tone = dealTones[i % dealTones.length];
                return (
                  <article
                    key={d.slug}
                    className="flex min-w-0 flex-col drop-shadow-xs"
                  >
                    <div
                      className={`ticket-top-cut flex-1 overflow-hidden rounded-t-3xl ${tone}`}
                    >
                      <DealPhoto deal={d} />
                      <div className="px-6 py-5">
                        {d.badge && (
                          <span className="sticker mb-2 bg-white text-cocoa">
                            {d.badge}
                          </span>
                        )}
                        <h3 className="text-[32px] break-words">{d.name}</h3>
                        {d.contents && (
                          <p className="mt-1.5 break-words">{d.contents}</p>
                        )}
                      </div>
                    </div>
                    <div
                      className={`ticket-bottom-cut flex items-center justify-between gap-3 rounded-b-3xl border-t-2 border-dashed border-current/35 px-6 pt-4.5 pb-5 ${tone}`}
                    >
                      <span className="text-2xl font-extrabold tabular-nums">
                        {naira(d.price)}
                      </span>
                      <AddButton
                        line={dealLine(d)}
                        className="bg-white text-cocoa"
                      />
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        <section className="mt-11 grid overflow-hidden rounded-3xl bg-cocoa text-white md:mt-16 md:rounded-[28px] lg:grid-cols-[1fr_1.25fr]">
          <div className="relative min-h-70 lg:min-h-95">
            <Image
              src="/images/products/birthday-cake-1.jpg"
              alt="Birthday cake on a stand"
              fill
              sizes="(max-width:1023px) 100vw, 500px"
              className="object-cover"
            />
          </div>
          <div className="px-4.5 py-6 md:px-9 md:py-8.5">
            <h2 className="text-4xl md:text-[44px]">Feed the crowd</h2>
            <ul className="mt-5 mb-2">
              {parties.map((d) => (
                <li
                  key={d.slug}
                  className="grid grid-cols-[1fr_auto_auto] items-center gap-2.5 border-t border-white/22 py-3 md:gap-4"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    {d.image && (
                      <Shot
                        name={d.slug}
                        src={d.image}
                        alt=""
                        className="size-14 shrink-0 rounded-xl"
                      />
                    )}
                    <span className="min-w-0 break-words">
                      <b className="block text-lg leading-tight">{d.name}</b>
                      <small className="text-sm">
                        {[d.badge, d.contents].filter(Boolean).join(" · ")}
                      </small>
                    </span>
                  </span>
                  <span className="text-lg font-extrabold text-mango tabular-nums">
                    {naira(d.price)}
                  </span>
                  <AddButton
                    line={dealLine(d)}
                    className="bg-white text-cocoa"
                  />
                </li>
              ))}
            </ul>
            <Link
              href="/bespoke"
              className="inline-flex min-h-11 items-center font-bold underline underline-offset-4 hover:text-mango"
            >
              Need something custom? Plan a bespoke order
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
