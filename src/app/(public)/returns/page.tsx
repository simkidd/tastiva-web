import type { Metadata } from "next";
import { Doc } from "@/components/Doc";

export const metadata: Metadata = { title: "Returns and refunds" };

export default function Page() {
  return (
    <Doc
      title="Returns and refunds"
      sub="If something isn’t right with your order."
      art="box"
      sections={[
        ["Tell us quickly", "Report missing, wrong or damaged items within 24 hours of delivery, with your order number and a quick photo."],
        ["Fresh and prepared food", "Perishable items generally cannot be returned, but we always offer a replacement or refund where an item is faulty or not what you ordered. This does not limit your rights under Nigerian consumer law."],
        ["Refunds", "Approved refunds are returned to your original payment method within 3–5 working days."],
      ]}
    />
  );
}
