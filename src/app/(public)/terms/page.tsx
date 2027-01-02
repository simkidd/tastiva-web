import type { Metadata } from "next";
import { Doc } from "@/components/Doc";

export const metadata: Metadata = { title: "Terms and conditions" };

export default function Page() {
  return (
    <Doc
      title="Terms of ordering"
      path="/terms"
      art="paper"
      sections={[
        [
          "Orders",
          "An order is accepted once we confirm it. We may decline an order if an item is unavailable and will refund any payment taken.",
        ],
        [
          "Prices",
          "Prices are listed in Nigerian Naira (₦). Delivery fees are shown clearly before you pay.",
        ],
        [
          "Allergies",
          "Food is prepared in kitchens where common allergens (nuts, dairy, gluten, shellfish) may be present. Please add a note or ask before ordering.",
        ],
        [
          "Business details",
          "Operated by Tastiva Foods Ltd, 14 Admiralty Way, Lekki Phase 1, Lagos. Governed by the laws of the Federal Republic of Nigeria.",
        ],
      ]}
    />
  );
}
