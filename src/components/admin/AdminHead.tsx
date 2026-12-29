export function AdminHead({
  title,
  note,
  children,
}: {
  title: string;
  note?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-4xl sm:text-5xl">{title}</h1>
        {note && <p className="mt-2 max-w-2xl text-sm text-cocoa/70">{note}</p>}
      </div>
      {children}
    </div>
  );
}

/** Loading, error and empty messages for an admin list. */
export function ListState({
  pending,
  error,
  empty,
}: {
  pending?: boolean;
  error?: Error | null;
  empty?: string | false;
}) {
  const text = error ? error.message : pending ? "Loading…" : empty;
  if (!text) return null;
  return (
    <p
      role={error ? "alert" : undefined}
      className={`rounded-2xl border border-cocoa/10 bg-white p-5 text-sm font-bold ${error ? "text-pink" : "text-cocoa/65"}`}
    >
      {text}
    </p>
  );
}
