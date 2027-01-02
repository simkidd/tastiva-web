import type { Metadata, Viewport } from "next";
import "@fontsource-variable/fredoka/wdth.css";
import "@fontsource-variable/dm-sans";
import "./globals.css";
import { Providers } from "@/components/Providers";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  ),
  title: {
    default: "Tastiva | A little taste of everything",
    template: "%s | Tastiva",
  },
  description: "Fresh produce, meals, drinks, bakes and treats.",
  openGraph: { type: "website", siteName: "Tastiva", locale: "en_NG" },
};

// Lets the bottom bar clear the line at the bottom of an iPhone screen.
export const viewport: Viewport = { viewportFit: "cover" };

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en-NG">
      <body className="bg-doodle">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
