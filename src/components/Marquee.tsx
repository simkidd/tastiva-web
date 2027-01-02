"use client";
import { useOfferDiscount, useOffers } from "@/hooks/useOffers";
import { stripLines } from "@/lib/offers";

function Track({ lines, copy = false }: { lines: string[]; copy?: boolean }) {
  return (
    <div aria-hidden={copy} className="flex shrink-0 items-center gap-6 pr-6">
      {lines.map((text) => (
        <span key={text} className="inline-flex items-center gap-6 whitespace-nowrap">
          <span>{text}</span>
          <span className="text-mango" aria-hidden="true">★</span>
        </span>
      ))}
    </div>
  );
}

/** The moving line itself, also used in the admin preview. */
export function Strip({ lines }: { lines: string[] }) {
  // Half of the copies have to fill a very wide screen, or the loop shows a gap.
  const width = lines.reduce((n, text) => n + text.length * 11 + 64, 0);
  const half = Math.max(2, Math.ceil(2800 / Math.max(width, 1)));
  return (
    <div
      role="group"
      aria-label="Highlights"
      className="marquee overflow-hidden bg-cocoa pt-3 pb-5 font-display text-sm font-bold tracking-wider text-white uppercase sm:text-base"
    >
      <div
        className="marquee-track"
        style={{ animationDuration: `${Math.round((half * width) / 50)}s` }}
      >
        {Array.from({ length: half * 2 }, (_, i) => (
          <Track key={i} lines={lines} copy={i > 0} />
        ))}
      </div>
    </div>
  );
}

export function Marquee() {
  const { offers } = useOffers();
  return <Strip lines={stripLines(offers, useOfferDiscount())} />;
}
