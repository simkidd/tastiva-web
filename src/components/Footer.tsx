import Image from "next/image";
import Link from "next/link";
import { categories } from "@/lib/catalog";
import { WhatsAppLink } from "./WhatsAppLink";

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

const socials = [
  {
    name: "Instagram",
    href: "https://instagram.com",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect width="20" height="20" x="2" y="2" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    name: "X",
    href: "https://x.com",
    icon: (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 4l16 16M20 4L4 20" />
      </svg>
    ),
  },
  {
    name: "TikTok",
    href: "https://tiktok.com",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
      </svg>
    ),
  },
  {
    name: "WhatsApp",
    href: null,
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z" />
      </svg>
    ),
  },
];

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
            <div className="flex items-center gap-2.5 pt-1">
              {socials.map((s) => {
                const props = {
                  target: "_blank",
                  rel: "noreferrer",
                  "aria-label": `Tastiva on ${s.name}`,
                  className:
                    "grid size-10 place-items-center rounded-xl border border-white/15 bg-white/5 text-white/85 transition-colors hover:border-mango hover:bg-mango hover:text-cocoa",
                };
                return s.href ? (
                  <a key={s.name} href={s.href} {...props}>
                    {s.icon}
                  </a>
                ) : (
                  <WhatsAppLink key={s.name} {...props}>
                    {s.icon}
                  </WhatsAppLink>
                );
              })}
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
