import type { Metadata } from "next";
import Link from "next/link";
import { card, PageHead } from "@/components/ui";
export const metadata: Metadata = { title: "FAQs" };
const faqs = [
  ["What can I order?", "Fresh produce, meals, drinks, bakes and treats, in one bag."],
  ["Can I collect my order?", "Choose store pickup at checkout."],
  ["How do I track an order?", "Enter your order number on the Track order page."],
  ["Do you handle allergens?", "Ingredient and allergen details are still being confirmed. Please ask before ordering."],
];
export default function Page() {
  return (
    <>
      <PageHead title="FAQs" sub="Quick answers" tone="bg-mango" />
      <div className="mx-auto max-w-2xl space-y-3 px-4 py-8">
        {faqs.map(([q, a]) => <details key={q} className={card}><summary className="min-h-8 cursor-pointer font-bold">{q}</summary><p className="mt-2">{a}</p></details>)}
        <p className="text-center">Still stuck? <Link href="/contact" className="font-bold underline">Contact us</Link></p>
      </div>
    </>
  );
}
