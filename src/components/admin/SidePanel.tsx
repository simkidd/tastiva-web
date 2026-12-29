"use client";
import { useId, useLayoutEffect, useRef } from "react";
import { X } from "lucide-react";

/** Details that slide in from the right, over the list. Render it only while it should be open. */
export function SidePanel({
  title,
  note,
  footer,
  onClose,
  children,
}: {
  title: string;
  note?: React.ReactNode;
  footer?: React.ReactNode;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const panel = useRef<HTMLDialogElement>(null);
  const id = useId();

  useLayoutEffect(() => {
    const dialog = panel.current;
    if (!dialog?.open) dialog?.showModal();
    // React's autoFocus runs before the panel opens, which then moves focus to Close.
    dialog?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    // Closing before removal sends keyboard focus back to the row that opened it.
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={panel}
      aria-labelledby={id}
      // React also passes up the close of a confirmation opened inside the panel.
      onClose={(e) =>
        e.target === e.currentTarget && !e.currentTarget.open && onClose()
      }
      onClick={(e) => e.target === panel.current && panel.current.close()}
      className="m-0 ml-auto h-dvh max-h-none w-full max-w-none bg-white p-0 text-cocoa shadow-xl transition-transform duration-200 backdrop:bg-cocoa/50 motion-reduce:transition-none sm:max-w-md starting:translate-x-full"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-start gap-3 border-b border-cocoa/10 px-5 py-4">
          <div className="min-w-0 flex-1">
            <h2 id={id} className="text-2xl break-words">
              {title}
            </h2>
            {note && <div className="mt-1.5 text-sm text-cocoa/70">{note}</div>}
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={() => panel.current?.close()}
            className="-mr-2 grid size-10 shrink-0 cursor-pointer place-items-center rounded-xl text-cocoa/70 hover:bg-stone hover:text-cocoa"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5">
          {children}
        </div>
        {footer && (
          <div className="border-t border-cocoa/10 px-5 py-4">{footer}</div>
        )}
      </div>
    </dialog>
  );
}
