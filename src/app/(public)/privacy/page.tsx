import type { Metadata } from "next";
import { Doc } from "@/components/Doc";

export const metadata: Metadata = { title: "Privacy policy" };

export default function Page() {
  return (
    <Doc
      title="Privacy policy"
      sub="How we handle your personal details."
      art="lock"
      sections={[
        ["What we collect", "Your name, phone number, email, delivery address and order details."],
        ["Why we use it", "To prepare, deliver and support your orders. Marketing updates require your separate consent."],
        ["Who sees it", "Kitchen staff and delivery partners who fulfill your order, plus our payment provider (Paystack). Card details are handled directly by the payment provider."],
        ["Stored on your device", "Your bag and session preferences are stored locally in your browser for a faster checkout experience."],
        ["Your rights", "Under the Nigeria Data Protection Act 2023 you can ask to access, correct or delete your data. Contact: privacy@tastiva.ng."],
      ]}
    />
  );
}
