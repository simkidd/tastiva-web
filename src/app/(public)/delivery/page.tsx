import type { Metadata } from "next";
import { getCheckoutConfig } from "@/lib/orders";
import { naira } from "@/lib/pricing";
import { Doc } from "@/components/Doc";

export const metadata: Metadata = { title: "Delivery" };

export default async function Page() {
  const { delivery } = await getCheckoutConfig();

  return (
    <Doc
      title="Delivery"
      sub="Fees, dispatch windows and pickup options across Lagos."
      art="scooter"
      sections={[
        ...delivery.map((d): [string, string] => [
          d.label,
          `${d.fee ? naira(d.fee) : "Free"}. ${d.eta}.${d.freeFrom ? ` Free on orders from ${naira(d.freeFrom)}.` : ""}`,
        ]),
        [
          "Delivery areas & cut-off times",
          "Same-day delivery covers Lekki, Victoria Island, Ikoyi, Surulere, Yaba, and Ikeja for orders placed before 7:00 PM. Counter pickup is available daily from 8:30 AM to 8:30 PM at 14 Admiralty Way, Lekki Phase 1.",
        ],
      ]}
    />
  );
}
