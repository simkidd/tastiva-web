"use client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Toaster } from "sonner";
import { CookieBanner } from "./CookieBanner";

export function Providers({ children }: { children: React.ReactNode }) {
  const isAdmin = usePathname().startsWith("/admin");
  const [client] = useState(() => new QueryClient());
  return (
    <QueryClientProvider client={client}>
      {children}
      {!isAdmin && <CookieBanner />}
      <Toaster
        position="top-center"
        toastOptions={{
          classNames: {
            toast:
              "!rounded-2xl !border !border-cocoa/12 !bg-white !text-cocoa !font-sans !shadow-lg !px-4 !py-3",
            title: "!font-bold !text-sm",
            description: "!text-xs !text-cocoa/70",
            success: "!border-leaf/30 !bg-[#F4FBEF] !text-cocoa",
            error: "!border-pink/30 !bg-[#FFF3F7] !text-cocoa",
            info: "!border-mango/50 !bg-[#FFFBEB] !text-cocoa",
          },
        }}
      />
    </QueryClientProvider>
  );
}
