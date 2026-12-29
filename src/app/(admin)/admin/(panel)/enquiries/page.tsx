import type { Metadata } from "next";
import { Suspense } from "react";
import { EnquiriesAdmin } from "./EnquiriesAdmin";

export const metadata: Metadata = { title: "Enquiries" };

export default function Page() {
  return (
    <Suspense>
      <EnquiriesAdmin />
    </Suspense>
  );
}
