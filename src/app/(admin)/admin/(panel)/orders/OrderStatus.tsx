const tones: Record<string, string> = {
  PENDING: "bg-mango/40",
  COMPLETED: "bg-[#DDF0C8]",
  CANCELLED: "bg-cocoa/10 text-cocoa/70",
};

export const stateLabel = (s: string) => {
  const text = s.replaceAll("_", " ").toLowerCase();
  return text.charAt(0).toUpperCase() + text.slice(1);
};

export function OrderStatus({ state }: { state: string }) {
  return (
    <span
      className={`inline-block rounded-full px-3 py-1 text-xs font-bold whitespace-nowrap ${tones[state] ?? "bg-[#EBD3F5]"}`}
    >
      {stateLabel(state)}
    </span>
  );
}
