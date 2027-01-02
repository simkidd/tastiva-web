import Image from "next/image";
import Link from "next/link";
import { categories } from "@/lib/catalog";
import { SocialLinks } from "./SocialLinks";

const careLinks = [
  ["Track order", "/track"],
  ["Delivery info", "/delivery"],
  ["Returns & refunds", "/returns"],
  ["FAQs", "/faqs"],
  ["Contact us", "/contact"],
] as const;

const companyLinks = [
  ["Bespoke orders", "/bespoke"],
  ["About Tastiva", "/about"],
  ["Privacy policy", "/privacy"],
  ["Terms of use", "/terms"],
] as const;

export function Footer() {
  return (
    <footer className="bg-cocoa text-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="space-y-4">
            <Link href="/" className="inline-block">
              <Image src="/logo-light.svg" alt="Tastiva" width={1000} height={508} className="h-auto w-36 sm:w-44" />
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-white/75">
              Fresh produce, hot meals, chilled sips, warm bakes and sweet treats — all in one stop.
            </p>
            <div className="pt-1">
              <SocialLinks />
            </div>
          </div>

          <div>
            <h2 className="mb-3 text-lg text-mango">Counters</h2>
            <ul className="space-y-2 text-sm text-white/80">
              <li>
                <Link href="/shop" className="inline-block py-1 transition-colors hover:text-white">
                  Shop everything
                </Link>
              </li>
              {categories.map((c) => (
                <li key={c.slug}>
                  <Link href={`/products?category=${c.slug}`} className="inline-block py-1 transition-colors hover:text-white">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="mb-3 text-lg text-mango">Customer care</h2>
            <ul className="space-y-2 text-sm text-white/80">
              {careLinks.map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className="inline-block py-1 transition-colors hover:text-white">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="mb-3 text-lg text-mango">Tastiva</h2>
            <ul className="space-y-2 text-sm text-white/80">
              {companyLinks.map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className="inline-block py-1 transition-colors hover:text-white">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/15 pt-6 text-xs text-white/60 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Tastiva. All rights reserved.</p>
          <p>Freshness delivered daily across Lagos</p>
        </div>
      </div>
    </footer>
  );
}
