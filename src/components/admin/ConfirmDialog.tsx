"use client";
import { useEffect, useId, useRef, useState } from "react";

/**
 * Asks before something that is hard to undo. Render it only while it should be open.
 * It stays open with the message if `onConfirm` fails.
 */
export function ConfirmDialog({
  title,
  confirm,
  cancel = "Cancel",
  onConfirm,
  onClose,
  children,
}: {
  title: string;
  confirm: string;
  cancel?: string;
  onConfirm: () => Promise<unknown>;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);

  const run = async () => {
    setBusy(true);
    setError("");
    try {
      await onConfirm();
      dialog.current?.close();
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  };

  return (
    <dialog
      ref={dialog}
      role="alertdialog"
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-text`}
      onClose={onClose}
      onCancel={(e) => busy && e.preventDefault()}
      onClick={(e) =>
        e.target === dialog.current && !busy && dialog.current.close()
      }
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-3xl bg-white p-0 text-cocoa shadow-xl transition-opacity duration-150 backdrop:bg-cocoa/50 motion-reduce:transition-none starting:opacity-0"
    >
      <div className="space-y-5 p-6">
        <div className="space-y-3">
          <h2 id={`${id}-title`} className="text-2xl break-words">
            {title}
          </h2>
          <div id={`${id}-text`} className="text-sm text-cocoa/80">
            {children}
          </div>
          {error && (
            <p role="alert" className="text-sm font-bold text-pink">
              {error}
            </p>
          )}
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          <button
            type="button"
            autoFocus
            disabled={busy}
            onClick={() => dialog.current?.close()}
            className="btn border border-cocoa/15 hover:bg-stone max-sm:flex-1"
          >
            {cancel}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={run}
            className="btn bg-pink text-white hover:bg-pink/90 max-sm:flex-1"
          >
            {confirm}
          </button>
        </div>
      </div>
    </dialog>
  );
}
