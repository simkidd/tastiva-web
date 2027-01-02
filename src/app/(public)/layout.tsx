import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PromoPopup } from "@/components/PromoPopup";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <Header />
      <main className="flex-1 min-h-[calc(100dvh-120px)]">{children}</main>
      <Footer />
      <PromoPopup />
    </div>
  );
}
