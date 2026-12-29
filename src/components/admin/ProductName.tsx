import Image from "next/image";
import { ImageIcon } from "lucide-react";

/** A product's photo and name, for the first column of a list. */
export function ProductName({ name, image }: { name: string; image?: string }) {
  return (
    <span className="flex items-center gap-3">
      {image ? (
        <Image
          src={image}
          alt=""
          width={44}
          height={44}
          className="size-11 shrink-0 rounded-lg object-cover"
        />
      ) : (
        <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-stone text-cocoa/50">
          <ImageIcon className="size-5" aria-hidden />
        </span>
      )}
      <span className="min-w-0 break-words">{name}</span>
    </span>
  );
}
