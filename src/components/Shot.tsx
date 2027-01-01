import { existsSync } from "node:fs";
import { join } from "node:path";
import Image from "next/image";

/** Shows `src`, or public/images/<name>.webp, .png, or .jpg when present (checked at build time). */
export function Shot({
  name,
  src,
  alt,
  className = "",
  contain = false,
}: {
  name: string;
  /** An uploaded photo, used before the files. */
  src?: string;
  alt: string;
  className?: string;
  contain?: boolean;
}) {
  const dir = join(process.cwd(), "public/images");
  const ext = existsSync(join(dir, `${name}.webp`))
    ? "webp"
    : existsSync(join(dir, `${name}.png`))
      ? "png"
      : existsSync(join(dir, `${name}.jpg`))
        ? "jpg"
        : null;

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {src || ext ? (
        <Image
          src={src ?? `/images/${name}.${ext}`}
          alt={alt}
          fill
          sizes="(max-width:768px) 90vw, 33vw"
          className={contain ? "object-contain" : "object-cover"}
        />
      ) : (
        <div
          role="img"
          aria-label={`${alt}, photo coming`}
          className="grid h-full place-items-center p-4 text-center text-sm text-cocoa/70"
        >
          {alt}
        </div>
      )}
    </div>
  );
}
