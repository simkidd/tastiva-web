/** An on or off switch with its words beside it. */
export function Switch({
  label,
  checked,
  onChange,
  children,
}: {
  /** For screen readers, when the words beside it aren't enough. */
  label?: string;
  checked: boolean;
  onChange: (on: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm font-bold">
      <input
        type="checkbox"
        role="switch"
        aria-label={label}
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="relative h-6 w-10.5 shrink-0 cursor-pointer appearance-none rounded-full bg-cocoa/45 transition-colors before:absolute before:top-0.75 before:left-0.75 before:size-4.5 before:rounded-full before:bg-white before:transition-transform checked:bg-leaf checked:before:translate-x-4.5 motion-reduce:before:transition-none"
      />
      {children}
    </label>
  );
}
