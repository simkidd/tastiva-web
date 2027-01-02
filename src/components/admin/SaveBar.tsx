"use client";
import { useEffect } from "react";

/** Stays in view while there are unsaved changes, and asks before the page is closed with them. */
export function SaveBar({
  problem,
  saving,
  onUndo,
  onSave,
}: {
  /** Why it can't be saved. */
  problem: string;
  saving: boolean;
  onUndo: () => void;
  onSave: () => void;
}) {
  useEffect(() => {
    const ask = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", ask);
    return () => window.removeEventListener("beforeunload", ask);
  }, []);

  return (
    <div className="sticky bottom-3 z-10 flex items-center justify-end gap-2.5 rounded-2xl border border-cocoa/15 bg-white p-3 shadow-lg max-sm:has-[[role=alert]]:flex-wrap sm:pl-5">
      {problem ? (
        <p
          role="alert"
          className="mr-auto text-sm font-bold text-berry max-sm:w-full"
        >
          {problem}
        </p>
      ) : (
        <p role="status" className="mr-auto min-w-0 text-sm font-bold">
          Changes not saved
        </p>
      )}
      <button
        type="button"
        onClick={onUndo}
        className="btn border border-cocoa/15 bg-white hover:bg-stone"
      >
        Undo
      </button>
      <button
        type="button"
        disabled={saving}
        onClick={onSave}
        className="btn shrink-0 bg-pink whitespace-nowrap text-white hover:bg-pink/90"
      >
        Save changes
      </button>
    </div>
  );
}
