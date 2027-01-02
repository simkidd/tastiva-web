import type { Metadata } from "next";
import { Doc } from "@/components/Doc";

export const metadata: Metadata = { title: "Privacy policy" };

export default function Page() {
  return (
    <Doc
      title="Your privacy"
      path="/privacy"
      art="lock"
      sections={[
        [
          "What we collect",
          "Your name, phone number, email, delivery address and order details, and anything you tell us in an order note or message, such as a food allergy. If you add a reference photo to a bespoke request, we collect that too.",
        ],
        [
          "Why we use it",
          "To prepare, deliver and support your orders. Marketing updates require your separate consent.",
        ],
        [
          "Who sees it",
          "Kitchen staff and delivery partners who fulfil your order, plus our payment provider, Paystack. Card details are handled directly by the payment provider. Reference photos are only seen by our team and are stored privately with our image provider, Cloudinary.",
        ],
        [
          "How long we keep photos",
          "We delete a reference photo 14 days after the date of your event. The rest of your request stays on record.",
        ],
        [
          "Stored on your device",
          "Your bag and session preferences are stored in your browser for a faster checkout. Cookies keep you signed in and let you see the orders you placed on this device.",
        ],
        [
          "Your rights",
          <>
            Under the Nigeria Data Protection Act 2023 you can ask to access,
            correct or delete your data. Contact{" "}
            <a
              href="mailto:privacy@tastiva.ng"
              className="font-bold underline underline-offset-4"
            >
              privacy@tastiva.ng
            </a>
            .
          </>,
        ],
      ]}
    />
  );
}
