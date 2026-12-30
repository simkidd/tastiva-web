import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { card, PageHead } from "@/components/ui";
import { API_URL } from "@/lib/api";
import { getStorefront, whatsappLink } from "@/lib/storefront";
import { ContactForm } from "./ContactForm";

export const metadata: Metadata = { title: "Contact" };

export default async function ContactPage() {
  if (API_URL) await connection();
  const { phone, whatsapp, email, address, hours } = (await getStorefront()).settings;

  return (
    <>
      <PageHead
        title="Say hello"
        sub="Questions about an order, party catering, or feedback — we’re always happy to hear from you."
        eyebrow="Customer care"
        tone="bg-grape text-white"
      />
      <div className="mx-auto grid max-w-5xl items-start gap-6 px-4 py-8 sm:px-6 sm:py-12 lg:grid-cols-[1fr_21rem]">
        <ContactForm />

        <aside className="space-y-4">
          <div className={`${card} space-y-4`}>
            <h2 className="text-2xl">Direct channels</h2>

            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-blush text-pink">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92Z" />
                  </svg>
                </span>
                <div>
                  <p className="text-xs font-bold text-cocoa/55 uppercase">Phone</p>
                  <a href={`tel:${phone.replace(/[^+\d]/g, "")}`} className="font-bold hover:text-pink">
                    {phone}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-mango/25 text-cocoa">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect width="20" height="16" x="2" y="4" rx="2" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                </span>
                <div>
                  <p className="text-xs font-bold text-cocoa/55 uppercase">Email</p>
                  <a href={`mailto:${email}`} className="font-bold break-all hover:text-pink">
                    {email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#EBD3F5] text-grape">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                </span>
                <div>
                  <p className="text-xs font-bold text-cocoa/55 uppercase">Kitchen &amp; Counter</p>
                  <p className="font-semibold">{address}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-stone text-cocoa">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                </span>
                <div>
                  <p className="text-xs font-bold text-cocoa/55 uppercase">Opening hours</p>
                  <p className="font-semibold">{hours}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-leaf/20 bg-[#DDF0C8] p-5 text-cocoa shadow-xs">
            <span className="sticker mb-2 bg-white text-leaf">Fastest reply</span>
            <h3 className="text-2xl">Chat on WhatsApp</h3>
            <p className="mt-1 text-xs leading-relaxed text-cocoa/80">
              Need to tweak an active order or book a same-day office lunch box? Message our counter directly.
            </p>
            <a
              href={whatsappLink(whatsapp)}
              target="_blank"
              rel="noreferrer"
              className="btn btn-sm mt-3 w-full bg-cocoa text-white hover:bg-cocoa/90"
            >
              Open WhatsApp →
            </a>
          </div>

          <div className="rounded-3xl border border-cocoa/10 bg-white p-5 text-sm shadow-xs">
            <p className="font-bold">Looking for an order?</p>
            <p className="mt-1 text-xs text-cocoa/65">Follow your delivery live from our kitchen counter.</p>
            <Link href="/track" className="mt-2 inline-block text-xs font-bold text-pink underline underline-offset-4">
              Track your order →
            </Link>
          </div>
        </aside>
      </div>
    </>
  );
}
