"use client";
import { useQuery } from "@tanstack/react-query";
import { getStorefront, standardDetails, whatsappLink } from "@/lib/storefront";

/** Opens a chat with the number saved in the admin, under Storefront. */
export function WhatsAppLink(props: Omit<React.ComponentProps<"a">, "href">) {
  const { data } = useQuery({
    queryKey: ["storefront"],
    queryFn: getStorefront,
    staleTime: 5 * 60_000,
  });
  const { whatsapp } = data?.settings ?? standardDetails;
  return <a {...props} href={whatsappLink(whatsapp)} />;
}
