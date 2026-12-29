import type { Metadata } from "next";
import { ReportsAdmin } from "./ReportsAdmin";

export const metadata: Metadata = { title: "Sales report" };

export default function Page() {
  return <ReportsAdmin />;
}
