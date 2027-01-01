const items = [
  "Fresh produce",
  "Smoky jollof",
  "Chilled sips",
  "Warm bakes",
  "Sweet treats",
  "Same-day Lagos delivery",
  "10% off with code TASTE10",
];

function Track({ copy = false }: { copy?: boolean }) {
  return (
    <div aria-hidden={copy} className="flex shrink-0 items-center gap-6 pr-6">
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
      role="group"
      aria-label="Highlights"
      className="marquee overflow-hidden bg-cocoa pt-3 pb-5 font-display text-sm font-bold tracking-wider text-white uppercase sm:text-base"
    >
      <div className="marquee-track">
        {/* Four, so the loop has no gap on a very wide screen. */}
        <Track />
        <Track copy />
        <Track copy />
        <Track copy />
      </div>
    </div>
  );
}
