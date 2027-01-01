import Link from "next/link";
import { connection } from "next/server";
import { categories, listProducts } from "@/lib/catalog";
import { API_URL } from "@/lib/api";
import { naira } from "@/lib/pricing";
import { getDeals } from "@/lib/deals";
import { getStorefront } from "@/lib/storefront";
import { Craving } from "@/components/Craving";
import { Grid } from "@/components/ProductCard";
import { Shot } from "@/components/Shot";
import { AddDeal } from "@/components/AddDeal";
import { PaperEdge } from "@/components/PaperEdge";
import { Marquee } from "@/components/Marquee";

const hero = {
  fresh: "Hand holding a mango",
  meals: "Woman enjoying jollof",
  sips: "Woman sipping a smoothie",
  bakes: "Hands breaking warm bread",
  treats: "Man biting a brownie",
};
const dealTones = [
  "bg-mango text-cocoa",
  "bg-grape text-white",
  "bg-[#DDF0C8] text-cocoa",
];
const steps = [
  ["browse", "Browse", "Pick from all five counters."],
  ["order", "Order", "Add to your bag and check out."],
  ["enjoy", "Enjoy", "Open the box and dig in."],
];
const partyTones = [
  "bg-[#FF9F45] text-cocoa",
  "bg-mango text-cocoa",
  "bg-[#FF9DC2] text-cocoa",
];

const bannerTones = [
  "bg-mango text-cocoa",
  "bg-grape text-white",
  "bg-[#DDF0C8] text-cocoa",
  "bg-cocoa text-white",
];

function Section({
  title,
  children,
  className = "",
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`px-4 py-14 ${className}`}>
      <div className="mx-auto max-w-6xl">
        <h2 className="mb-8 text-center text-5xl md:text-6xl">{title}</h2>
        {children}
      </div>
    </section>
  );
}

function Banner({
  name,
  title,
  text,
  className,
}: {
  name: string;
  title: string;
  text: string;
  className: string;
}) {
  return (
    <div className={`overflow-hidden rounded-3xl ${className}`}>
      <Shot
        name={name}
        alt={`${title} photography`}
        className="h-64 bg-white md:h-80"
      />
      <div className="p-6">
        <h3 className="text-4xl">{title}</h3>
        <p className="my-2">{text}</p>
        <Link
          href={`/shop?category=${name}`}
          className="btn bg-white text-cocoa"
        >
          Shop now
        </Link>
      </div>
    </div>
  );
}

export default async function Home() {
  // With an API, build the page per visit so staff changes show straight away.
  if (API_URL) await connection();
  const [items, { banners }, bundles] = await Promise.all([
    listProducts(),
    getStorefront(),
    getDeals(),
  ]);
  const deals = bundles.filter((d) => d.kind === "DEAL");
  const parties = bundles.filter((d) => d.kind === "PARTY");
  return (
    <>
      <div className="relative">
        <Marquee />
        <PaperEdge
          color="#F02D78"
          size="sm"
          className="relative z-10 -mt-2 sm:-mt-2.5"
        />
      </div>
      <section className="relative bg-pink pt-8 pb-14 text-center text-white md:pt-14">
        <h1 className="px-4 text-[2.75rem] sm:text-6xl md:text-9xl">
          A little taste
          <br />
          of everything.
        </h1>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/shop" className="btn bg-mango text-cocoa">
            Order now
          </Link>
          {deals.length > 0 && (
            <a href="#deals" className="btn bg-white text-pink">
              View deals
            </a>
          )}
        </div>
        <div className="no-scrollbar mt-8 flex snap-x gap-3 overflow-x-auto px-4 pt-4 [justify-content:safe_center]">
          {categories.map((c) => (
            <Link
              key={c.slug}
              href={`/shop?category=${c.slug}`}
              className="tile relative h-96 w-60 shrink-0 snap-center"
            >
              <span
                className="absolute inset-x-0 top-16 bottom-0 rounded-3xl"
                style={{ background: c.tint }}
              />
              <div className="par absolute inset-x-0 top-0 bottom-14">
                <div className="pop h-full">
                  <Shot
                    name={`hero-${c.slug}`}
                    alt={hero[c.slug]}
                    contain
                    className="h-full"
                  />
                </div>
              </div>
              <span className="absolute inset-x-0 bottom-3 font-display text-3xl font-bold text-cocoa uppercase">
                {c.name}
              </span>
            </Link>
          ))}
        </div>
        <PaperEdge
          color="#F02D78"
          flip
          className="absolute inset-x-0 -bottom-5 sm:-bottom-7"
        />
      </section>

      {banners.length > 0 && (
        <section aria-label="Offers" className="px-4 pt-14">
          <div className="mx-auto grid max-w-6xl gap-4 md:grid-cols-2">
            {banners.map((b, i) => (
              <Link
                key={b.id}
                href={b.link}
                className={`rounded-3xl p-6 shadow-xs transition-transform hover:-translate-y-1 last:odd:md:col-span-2 sm:p-8 ${bannerTones[i % bannerTones.length]}`}
              >
                <h2 className="text-4xl break-words md:text-5xl">{b.title}</h2>
                {b.text && <p className="mt-2 break-words">{b.text}</p>}
              </Link>
            ))}
          </div>
        </section>
      )}

      <Section title="Pick your craving">
        <Craving items={items} />
      </Section>

      {deals.length > 0 && (
        <div id="deals">
          <Section title="Deals that make sense">
            <div className="grid gap-4 md:grid-cols-3">
              {deals.map((d, i) => {
                const tone = dealTones[i % dealTones.length];
                return (
                  <div key={d.slug} className="flex flex-col drop-shadow-xs">
                    <div
                      className={`ticket-top-cut flex flex-1 flex-col overflow-hidden rounded-t-3xl ${tone}`}
                    >
                      <Shot
                        name={d.slug}
                        src={d.image}
                        alt={`${d.name} bundle`}
                        className="h-52 bg-white"
                      />
                      <div className="p-6 pb-5">
                        {d.badge && (
                          <span className="sticker mb-2 bg-white text-cocoa">
                            {d.badge}
                          </span>
                        )}
                        <h3 className="text-4xl break-words">{d.name}</h3>
                        {d.contents && (
                          <p className="mt-2 break-words">{d.contents}</p>
                        )}
                      </div>
                    </div>
                    <div
                      className={`ticket-bottom-cut flex flex-col gap-3 rounded-b-3xl border-t-2 border-dashed border-cocoa/20 p-6 pt-5 ${tone}`}
                    >
                      <p className="font-display text-3xl">{naira(d.price)}</p>
                      <AddDeal id={d.slug} name={d.name} price={d.price} />
                    </div>
                  </div>
                );
              })}
            </div>
          </Section>
        </div>
      )}

      <Section title="Browse then order" className="bg-[#F7F5F6]/90">
        <ol className="grid gap-4 md:grid-cols-3">
          {steps.map(([id, t, text], i) => (
            <li
              key={id}
              className="overflow-hidden rounded-3xl bg-cocoa text-white"
            >
              <Shot
                name={`step-${id}`}
                alt={`${t} photography`}
                className="h-64 bg-white"
              />
              <div className="p-5">
                <p className="text-sm">Step {i + 1}</p>
                <h3 className="text-3xl text-mango">{t}</h3>
                <p>{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <Section title="Crowd favourites">
        <Grid
          items={items.filter((p) =>
            [
              "jollof-chicken",
              "berry-smoothie",
              "meat-pie",
              "brownie",
            ].includes(p.slug),
          )}
        />
      </Section>

      <div className="relative">
        <PaperEdge color="#DDF0C8" />
        <Section title="From the market" className="bg-[#DDF0C8]">
          <Grid items={items.filter((p) => p.category === "fresh")} />
        </Section>
        <PaperEdge color="#DDF0C8" flip />
      </div>

      <Section title="Eat well, sip well">
        <div className="grid gap-4 md:grid-cols-2">
          <Banner
            name="meals"
            title="Meals"
            text="Proper lunch, packed to go."
            className="bg-pink text-white"
          />
          <Banner
            name="sips"
            title="Sips"
            text="Smoothies, juices and yoghurt."
            className="bg-grape text-white"
          />
        </div>
      </Section>

      <Section title="Save room">
        <div className="grid gap-4 md:grid-cols-2">
          <Banner
            name="bakes"
            title="Bakes"
            text="Bread, pies and cakes."
            className="bg-[#FFDCC4] text-cocoa"
          />
          <Banner
            name="treats"
            title="Treats"
            text="Brownies, cookies and chocolate."
            className="bg-[#FF9DC2] text-cocoa"
          />
        </div>
      </Section>

      <Section title="Feed the crowd" className="bg-[#F7F5F6]/90">
        <div className="grid gap-4 md:grid-cols-3">
          {parties.map((d, i) => (
            <div
              key={d.slug}
              className={`overflow-hidden rounded-3xl ${partyTones[i % partyTones.length]}`}
            >
              <Shot
                name={d.slug}
                src={d.image}
                alt={`${d.name} photography`}
                className="h-56 bg-white"
              />
              <div className="p-5">
                {d.badge && (
                  <span className="sticker mb-2 bg-white text-cocoa">
                    {d.badge}
                  </span>
                )}
                <h3 className="text-3xl break-words">{d.name}</h3>
                {d.contents && <p className="mt-1 break-words">{d.contents}</p>}
                <p className="mt-1 font-display text-2xl">{naira(d.price)}</p>
                <AddDeal
                  id={d.slug}
                  name={d.name}
                  price={d.price}
                  className="mt-4 w-full"
                />
              </div>
            </div>
          ))}
        </div>
        <div className="mt-8 text-center">
          <Link
            href="/bespoke"
            className="btn border border-cocoa/15 bg-white text-cocoa hover:bg-mango/30"
          >
            Need a custom cake or larger spread? Plan a bespoke order →
          </Link>
        </div>
      </Section>

      <Section title="A little of everything, under one roof">
        <div className="grid items-center gap-8 md:grid-cols-2">
          <p className="text-xl">
            Fresh produce, hot meals and sweet things in one stop, so one order
            covers lunch and the week ahead.
          </p>
          <Shot
            name="brand"
            alt="Shop floor or team"
            className="h-72 rounded-3xl bg-[#F7F5F6]"
          />
        </div>
      </Section>

      <div className="relative">
        <PaperEdge color="#FFB800" />
        <Section title="Customer reviews" className="bg-mango">
          <div className="grid gap-4 md:grid-cols-3">
            {[
              [
                "Tunde A.",
                "TA",
                "Lekki Phase 1",
                "Ordered jollof, berry smoothies, and ripe plantain in one bag — everything arrived hot and fresh.",
              ],
              [
                "Chidinma O.",
                "CO",
                "Victoria Island",
                "The meat pies are still flaky when they get here, and the zobo cooler tastes homemade.",
              ],
              [
                "Damilola K.",
                "DK",
                "Yaba",
                "Our Friday office lunch box was a hit. Super easy to order for the whole team.",
              ],
            ].map(([name, initials, area, quote]) => (
              <figure
                key={name}
                className="flex flex-col justify-between rounded-3xl border border-cocoa/10 bg-white p-6 shadow-xs"
              >
                <div>
                  <p
                    className="mb-2 text-sm tracking-widest text-mango"
                    aria-label="5 out of 5 stars"
                  >
                    ★★★★★
                  </p>
                  <blockquote className="text-sm leading-relaxed text-cocoa/85">
                    “{quote}”
                  </blockquote>
                </div>
                <figcaption className="mt-4 flex items-center gap-3 border-t border-cocoa/10 pt-3">
                  <span className="grid size-9 place-items-center rounded-full bg-blush font-display text-sm font-bold text-pink">
                    {initials}
                  </span>
                  <div>
                    <p className="text-sm font-bold">{name}</p>
                    <p className="text-xs text-cocoa/60">{area}</p>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
          <div className="mt-8 text-center">
            <Link
              href="/bespoke"
              className="btn border border-cocoa/15 bg-white text-cocoa hover:bg-mango/30"
            >
              Need a custom cake or larger spread? Plan a bespoke order →
            </Link>
          </div>
        </Section>
      </div>
    </>
  );
}
