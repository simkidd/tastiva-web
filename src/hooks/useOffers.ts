"use client";
import { useQuery } from "@tanstack/react-query";
import { API_URL } from "@/lib/api";
import { standardOffers, type Offers } from "@/lib/offers";
import { checkDiscount } from "@/lib/orders";

const KEY = "tastiva-admin-offers";
export const offersKey = ["offers"];

/** The API can't keep these yet, so with an API everyone gets the standard ones. */
async function getOffers(): Promise<Offers> {
  if (API_URL) return standardOffers;
  try {
    return { ...standardOffers, ...JSON.parse(localStorage.getItem(KEY) ?? "") };
  } catch {
    return standardOffers;
  }
}
/** Keeps them in this browser. */
export async function saveOffers(offers: Offers) {
  localStorage.setItem(KEY, JSON.stringify(offers));
  return offers;
}

/** The saved offers, or the standard ones while they load. */
export function useOffers() {
  const query = useQuery({ queryKey: offersKey, queryFn: getOffers });
  return { offers: query.data ?? standardOffers, ready: query.isSuccess };
}

/** The popup's discount, only while customers can really use the code. */
export function useOfferDiscount() {
  const { offers, ready } = useOffers();
  const { on, code } = offers.popup;
  const query = useQuery({
    queryKey: ["offer-code", code],
    queryFn: () => checkDiscount(code),
    enabled: ready && on,
    retry: false,
    // The API allows a few checks a minute, and customers type codes at checkout too.
    staleTime: API_URL ? 10 * 60_000 : 0,
    refetchOnWindowFocus: !API_URL,
  });
  return on && query.isSuccess ? query.data : undefined;
}
