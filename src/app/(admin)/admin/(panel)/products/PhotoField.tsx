"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import { ImageIcon } from "lucide-react";
import { API_URL } from "@/lib/api";
import { card } from "@/components/ui";

/** Shows the product photo and lets staff choose a new one. It uploads when the form is saved. */
export function PhotoField({
  name,
  image,
  file,
  onPick,
  disabled,
}: {
  name: string;
  image?: string;
  file: File | null;
  onPick: (file: File | null) => void;
  disabled: boolean;
}) {
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!file) {
      setPreview("");
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const pick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.files?.[0];
    e.target.value = "";
    if (!next) return;
    const problem = !/^image\/(jpeg|png|webp)$/.test(next.type)
      ? "Choose a JPG, PNG or WebP photo"
      : next.size > 5 * 1024 * 1024
        ? "Choose a photo under 5 MB"
        : "";
    setError(problem);
    if (!problem) onPick(next);
  };
  const src = preview || image;

  return (
    <section className={`${card} space-y-3`}>
      <h2 className="text-2xl">Photo</h2>
      {src ? (
        <Image
          src={src}
          alt={name}
          width={320}
          height={320}
          unoptimized={!!preview}
          className="aspect-square w-full rounded-2xl object-cover max-lg:max-w-64"
        />
      ) : (
        <div className="grid aspect-square w-full place-items-center rounded-2xl bg-stone text-cocoa/50 max-lg:max-w-64">
          <ImageIcon className="size-8" aria-hidden />
        </div>
      )}
      {API_URL ? (
        <>
          <div className="flex flex-wrap gap-2">
            <label
              className={`btn btn-sm border border-cocoa/15 hover:border-cocoa has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-grape ${disabled ? "pointer-events-none opacity-50" : ""}`}
            >
              {src ? "Change photo" : "Choose photo"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={disabled}
                onChange={pick}
                className="sr-only"
              />
            </label>
            {file && (
              <button
                type="button"
                disabled={disabled}
                onClick={() => onPick(null)}
                className="btn btn-sm text-pink hover:bg-blush"
              >
                Undo
              </button>
            )}
          </div>
          <p className="text-xs text-cocoa/70">
            {file
              ? "The new photo uploads when you save."
              : "JPG, PNG or WebP, up to 5 MB."}
          </p>
        </>
      ) : (
        <p className="text-xs text-cocoa/70">
          Connect the API to upload photos.
        </p>
      )}
      {error && (
        <p role="alert" className="text-xs font-semibold text-pink">
          {error}
        </p>
      )}
    </section>
  );
}
