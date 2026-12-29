const items = [
  "Fresh produce",
  "Smoky jollof",
  "Chilled sips",
  "Warm bakes",
  "Sweet treats",
  "Same-day Lagos delivery",
  "10% off with code TASTE10",
];

function Track() {
  return (
    <div className="flex shrink-0 items-center gap-6 pr-6">
      {items.map((text) => (
        <span key={text} className="inline-flex items-center gap-6 whitespace-nowrap">
          <span>{text}</span>
          <span className="text-mango" aria-hidden="true">★</span>
        </span>
      ))}
    </div>
  );
}

export function Marquee() {
  return (
    <div
      aria-label="Highlights"
      className="marquee overflow-hidden border-y border-cocoa/15 bg-cocoa py-3 font-display text-sm font-bold tracking-wider text-white uppercase sm:text-base"
    >
      <div className="marquee-track">
        <Track />
        <Track />
      </div>
    </div>
  );
}
