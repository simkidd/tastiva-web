import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import type { ReactNode } from "react";
import { RuleText } from "@/components/RuleText";
import { PageHead } from "@/components/ui";
import { API_URL } from "@/lib/api";
import { getCheckoutConfig } from "@/lib/orders";
import { naira } from "@/lib/pricing";

export const metadata: Metadata = { title: "FAQs" };

const to = (href: string, words: string) => (
  <Link href={href} className="font-bold underline underline-offset-4">
    {words}
  </Link>
);

export default async function Page() {
  if (API_URL) await connection();
  const { delivery } = await getCheckoutConfig();
  const fees = delivery
    .map(
      (d) =>
        `${d.label} is ${d.fee ? naira(d.fee) : "free"}${d.fee && d.freeFrom ? `, or free from ${naira(d.freeFrom)}` : ""}.`,
    )
    .join(" ");

  const groups: [string, [string, ReactNode][]][] = [
    [
      "Ordering",
      [
        [
          "What can I order?",
          "Fresh produce, meals, drinks, bakes and treats, all in one bag.",
        ],
        [
          "Can I order a custom cake?",
          <>
            Yes. Custom cakes need <RuleText show="cakeHours" /> of notice. Send
            us a{" "}
            {to("/bespoke", "bespoke request")} and we will reply with a quote
            within 24 hours.
          </>,
        ],
        [
          "How do I pay?",
          "You pay online at checkout. Card details are handled by Paystack.",
        ],
      ],
    ],
    [
      "Delivery",
      [
        ["How much is delivery?", fees],
        [
          "Can I get it today?",
          <>
            Yes, if you order before <RuleText show="orderBefore" /> in{" "}
            <RuleText show="areas" />.
          </>,
        ],
        ["Can I collect my order?", "Yes. Choose store pickup at checkout."],
        [
          "How do I track an order?",
          <>
            Enter your order number on the {to("/track", "Track order")} page.
          </>,
        ],
      ],
    ],
    [
      "Food and refunds",
      [
        [
          "Do you handle allergens?",
          "Our kitchen handles nuts, dairy, gluten and shellfish. Please ask before ordering if you have an allergy.",
        ],
        [
          "Something arrived wrong. What now?",
          <>
            {to("/contact", "Tell us")} within 24 hours with your order number
            and a quick photo. We will replace or refund it.
          </>,
        ],
        [
          "How long do refunds take?",
          "3 to 5 working days, back to the way you paid.",
        ],
      ],
    ],
  ];

  return (
    <>
      <PageHead title="Quick answers" art="question" />
      <div className="mx-auto max-w-6xl px-4 pb-16 md:px-6">
        {groups.map(([group, questions], i) => (
          <section
            key={group}
            className="grid gap-3 pt-9 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-8"
          >
            <h2 className="text-[28px] lg:pt-3.5">{group}</h2>
            <div className="grid gap-2">
              {questions.map(([question, answer], j) => (
                <details
                  key={question}
                  open={i + j === 0}
                  className="group rounded-2xl border border-[#ECE8EA] bg-white"
                >
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-5 py-3 font-bold [&::-webkit-details-marker]:hidden">
                    {question}
                    <span
                      aria-hidden="true"
                      className="text-2xl leading-none transition-transform group-open:rotate-45 motion-reduce:transition-none"
                    >
                      +
                    </span>
                  </summary>
                  <p className="max-w-[65ch] px-5 pb-4.5">{answer}</p>
                </details>
              ))}
            </div>
          </section>
        ))}
        <p className="mt-10 text-center">
          <Link
            href="/contact"
            className="btn border border-cocoa/12 bg-white hover:bg-stone"
          >
            Still stuck? Talk to us
          </Link>
        </p>
      </div>
    </>
  );
}
