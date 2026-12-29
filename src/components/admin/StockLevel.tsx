export const LOW_STOCK = 5;

/** A stock count in words. `null` means the product is not counted; `undefined` means not loaded. */
export function StockLevel({ stock }: { stock?: number | null }) {
  if (stock === undefined) return <span className="text-cocoa/60">–</span>;
  if (stock === null) return <span className="text-cocoa/70">Not tracked</span>;
  return (
    <span className={stock <= LOW_STOCK ? "font-bold text-pink" : ""}>
      {stock ? `${stock} left` : "Sold out"}
    </span>
  );
}
