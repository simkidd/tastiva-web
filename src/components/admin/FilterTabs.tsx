"use client";
import { useEffect, useRef } from "react";

export type FilterTab = { id: string; label: string; count?: number };

/** One-tap filters, usually with counts, above a list. Scrolls sideways when there is no room. */
export function FilterTabs({
  label,
  tabs,
  value,
  onChange,
}: {
  label: string;
  tabs: FilterTab[];
  value: string;
  onChange: (id: string) => void;
}) {
  const bar = useRef<HTMLDivElement>(null);

  // A link can open a tab past the edge of the bar, and counts that load later widen the bar.
  const counts = tabs.map((t) => t.count).join();
  useEffect(() => {
    const box = bar.current;
    const tab = box?.querySelector<HTMLElement>("[aria-pressed=true]");
    if (!box || !tab) return;
    const [b, t] = [box.getBoundingClientRect(), tab.getBoundingClientRect()];
    if (t.left < b.left) box.scrollLeft += t.left - b.left;
    else if (t.right > b.right) box.scrollLeft += t.right - b.right;
  }, [value, counts]);

  return (
    <div
      ref={bar}
      role="group"
      aria-label={label}
      className="no-scrollbar flex gap-1 overflow-x-auto border-b border-cocoa/10"
    >
      {tabs.map((t) => {
        const active = t.id === value;
        return (
          <button
            key={t.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(t.id)}
            className={`flex min-h-11 shrink-0 cursor-pointer items-center gap-2 border-b-2 px-3 text-sm font-bold focus-visible:-outline-offset-3 ${active ? "border-pink text-cocoa" : "border-transparent text-cocoa/65 hover:text-cocoa"}`}
          >
            {t.label}
            {t.count !== undefined && (
              <span
                className={`rounded-full px-2 py-0.5 text-xs ${active ? "bg-cocoa text-white" : "bg-cocoa/10"}`}
              >
                {t.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
