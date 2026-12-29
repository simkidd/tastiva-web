"use client";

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
  return (
    <div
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
