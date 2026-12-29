import type { Metadata } from "next";
import { Editor } from "@/components/admin/Editor";

export const metadata: Metadata = { title: "Delivery" };

export default function Page() {
  return <Editor kind="delivery" />;
}
