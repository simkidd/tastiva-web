"use client";
import { useState } from "react";
import { toast } from "sonner";
import { useCart } from "@/stores/cart.store";

export function AddDeal({
  id,
  name,
  price,
  className = "",
}: {
  id: string;
  name: string;
  price: number;
  className?: string;
}) {
  const add = useCart((s) => s.add);
  const [done, setDone] = useState(false);

  const handleClick = () => {
    add({ key: id, slug: id, name, options: "Bundle", unitPrice: price, qty: 1 });
    setDone(true);
    toast.success(`${name} added to your bag`);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`btn bg-cocoa text-white hover:bg-cocoa/90 ${className}`}
    >
      {done ? "Added ✓ Add another" : "Grab deal"}
    </button>
  );
}
