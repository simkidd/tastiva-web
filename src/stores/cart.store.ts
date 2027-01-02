"use client";
import { useEffect, useState } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { MAX_QTY, type Line } from "@/lib/pricing";
type Cart = { lines: Line[]; add: (l: Line) => void; setQty: (key: string, qty: number) => void; clear: () => void };
export const useCart = create<Cart>()(persist((set) => ({
  lines: [],
  clear: () => set({ lines: [] }),
  add: (l) => set((s) => s.lines.some((x) => x.key === l.key)
    ? { lines: s.lines.map((x) => (x.key === l.key ? { ...x, qty: Math.min(MAX_QTY, x.qty + l.qty) } : x)) }
    : { lines: [...s.lines, l] }),
  setQty: (key, qty) => set((s) => ({ lines: qty < 1 ? s.lines.filter((x) => x.key !== key) : s.lines.map((x) => (x.key === key ? { ...x, qty: Math.min(MAX_QTY, qty) } : x)) })),
}), { name: "tastiva-cart", skipHydration: true }));
export function useCartReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => { void Promise.resolve(useCart.persist.rehydrate()).then(() => setReady(true)); }, []);
  return ready;
}
