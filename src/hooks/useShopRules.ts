"use client";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { API_URL } from "@/lib/api";
import {
  lagosNow,
  standardRules,
  type Moment,
  type ShopRules,
} from "@/lib/shop-rules";

const KEY = "tastiva-admin-rules";
export const rulesKey = ["shop-rules"];

/** The API can't keep these yet, so with an API everyone gets the standard rules. */
export async function getRules(): Promise<ShopRules> {
  if (API_URL) return standardRules;
  try {
    return { ...standardRules, ...JSON.parse(localStorage.getItem(KEY) ?? "") };
  } catch {
    return standardRules;
  }
}
/** Keeps them in this browser. */
export async function saveRules(rules: ShopRules) {
  localStorage.setItem(KEY, JSON.stringify(rules));
  return rules;
}

/** The saved rules, or the standard ones while they load. */
export function useShopRules() {
  const query = useQuery({ queryKey: rulesKey, queryFn: getRules });
  return { rules: query.data ?? standardRules, ready: query.isSuccess };
}

/** The time in Lagos, kept up to date. Null until the page's code is running. */
export function useLagosNow() {
  const [now, setNow] = useState<Moment | null>(null);
  useEffect(() => {
    const update = () =>
      setNow((old) => {
        const next = lagosNow();
        return old?.date === next.date && old.time === next.time ? old : next;
      });
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, []);
  return now;
}
