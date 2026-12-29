import type { Metadata } from "next";
import { AuditAdmin } from "./AuditAdmin";

export const metadata: Metadata = { title: "Activity log" };

export default function Page() {
  return <AuditAdmin />;
}
