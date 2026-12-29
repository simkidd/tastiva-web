/** An on or off status, such as "Available" or "Hidden". */
export function Pill({
  on,
  children,
}: {
  on: boolean;
  children: React.ReactNode;
}) {
  return (
    <span
      className={`inline-block rounded-full px-3 py-1 text-xs font-bold whitespace-nowrap ${on ? "bg-[#DDF0C8]" : "bg-cocoa/10 text-cocoa/70"}`}
    >
      {children}
    </span>
  );
}
