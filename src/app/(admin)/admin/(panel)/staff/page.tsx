import type { Metadata } from "next";
import { Editor } from "@/components/admin/Editor";

export const metadata: Metadata = { title: "Staff and roles" };

export default function Page() {
  return <Editor kind="staff" />;
}
