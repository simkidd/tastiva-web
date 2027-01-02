import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { RuleText } from "@/components/RuleText";
import { card, PageHead } from "@/components/ui";
import { API_URL } from "@/lib/api";
import { getStorefront, whatsappLink } from "@/lib/storefront";
import { ContactForm } from "./ContactForm";

export const metadata: Metadata = { title: "Contact" };

export default async function ContactPage() {
  if (API_URL) await connection();
  const { phone, whatsapp, email, address, hours } = (await getStorefront())
    .settings;
  const link = "font-bold underline underline-offset-4 wrap-anywhere";
  const ways = [
    [
      "Phone",
      <a key="a" href={`tel:${phone.replace(/[^+\d]/g, "")}`} className={link}>
        {phone}
      </a>,
    ],
    [
      "Email",
      <a key="a" href={`mailto:${email}`} className={link}>
        {email}
      </a>,
    ],
    ["Kitchen", address],
    ["Pickup", <RuleText key="p" show="pickup" />],
  ] as const;

  return (
    <>
      <PageHead
        title="Talk to us"
        // With an API, staff still write the hours on the Storefront page.
        sub={API_URL ? hours : <RuleText show="hours" />}
        art="chat"
      />
      <div className="mx-auto grid max-w-6xl items-start gap-5 px-4 pt-8 pb-16 md:px-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8">
        <div className="grid min-w-0 gap-3.5">
          <section className="rounded-3xl bg-[#DDF0C8] p-5 md:p-6">
            <h2 className="text-4xl">WhatsApp is fastest</h2>
            <p className="mt-2">
              Change an order, ask about an ingredient or book an office lunch.
            </p>
            <a
              href={whatsappLink(whatsapp)}
              target="_blank"
              rel="noreferrer"
              className="btn mt-4.5 bg-cocoa text-white"
            >
              Open WhatsApp
            </a>
          </section>
          <ContactForm />
        </div>

        <aside className={card}>
          <h2 className="text-[28px]">Find us</h2>
          <dl className="mt-4">
            {ways.map(([name, value]) => (
              <div
                key={name}
                className="flex justify-between gap-4 border-t border-cocoa/12 py-3.5"
              >
                <dt>{name}</dt>
                <dd className="min-w-0 text-right font-bold">{value}</dd>
              </div>
            ))}
          </dl>
          <Link
            href="/track"
            className="inline-flex min-h-11 items-center font-bold underline underline-offset-4"
          >
            Track an order instead
          </Link>
        </aside>
      </div>
    </>
  );
}
