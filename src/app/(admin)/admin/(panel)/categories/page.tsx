import type { Metadata } from "next";
import { Editor } from "@/components/admin/Editor";

export const metadata: Metadata = { title: "Categories" };

export default function Page() {
  return <Editor kind="categories" />;
}
