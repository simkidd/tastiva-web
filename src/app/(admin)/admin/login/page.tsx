import type { Metadata } from "next";
import { AdminLogin } from "./AdminLogin";

export const metadata: Metadata = { title: "Staff sign in" };

export default function Page() {
  return <AdminLogin />;
}
