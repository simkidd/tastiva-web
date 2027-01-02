"use client";
import { ImagePlus } from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { shrinkPhoto } from "@/lib/shrink-photo";

/** One optional reference photo. It is only sent with the finished request. */
export function PhotoBox({
  photo,
  onChange,
}: {
  photo: File | null;
  onChange: (photo: File | null) => void;
}) {
  const [preview, setPreview] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!photo) {
      setPreview("");
      return;
    }
    const url = URL.createObjectURL(photo);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  const pick = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // So the same file can be picked again after removing it.
    e.target.value = "";
    if (!file) return;
    setProblem("");
    setBusy(true);
    try {
      onChange(await shrinkPhoto(file));
    } catch (e) {
      setProblem((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const ring =
    "has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-grape";
  const chooser = (
    <input
      ref={input}
      type="file"
      name="photo"
      accept="image/jpeg,image/png,image/webp"
      aria-describedby="photo-note"
      disabled={busy}
      onChange={pick}
      className="sr-only"
    />
  );

  return (
    <div className="mt-4">
      <p className="text-[15px] font-bold">Reference photo (optional)</p>
      {photo && preview ? (
        <div className="mt-1.5 flex items-center gap-4 rounded-2xl border border-cocoa/12 p-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={preview}
            alt="The photo you chose"
            className="size-24 shrink-0 rounded-xl object-cover md:size-28"
          />
          <div className="flex flex-wrap gap-2">
            <label
              className={`btn min-h-11 cursor-pointer border border-cocoa/12 bg-white hover:bg-stone ${ring}`}
            >
              Change photo
              {chooser}
            </label>
            <button
              type="button"
              onClick={() => {
                onChange(null);
                // The button goes away, so move to the box that replaces it.
                requestAnimationFrame(() => input.current?.focus());
              }}
              className="min-h-11 cursor-pointer px-2 font-bold underline underline-offset-4"
            >
              Remove
            </button>
          </div>
        </div>
      ) : (
        <label
          className={`mt-1.5 flex min-h-20 cursor-pointer items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-cocoa/25 px-4 font-bold hover:border-cocoa hover:bg-stone ${ring}`}
        >
          <ImagePlus aria-hidden="true" className="size-6 shrink-0" />
          {busy ? "Getting it ready…" : "Add a photo"}
          {chooser}
        </label>
      )}
      <p id="photo-note" className="mt-1.5 text-sm">
        A cake, table or style you like. Only our team will see it.
      </p>
      {problem && (
        <p role="alert" className="mt-1.5 text-sm font-bold text-berry">
          {problem}
        </p>
      )}
    </div>
  );
}
