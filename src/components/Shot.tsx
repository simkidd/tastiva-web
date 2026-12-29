import { existsSync } from "node:fs";
import { join } from "node:path";
import Image from "next/image";

/** Shows public/images/<name>.webp, .png, or .jpg when present (checked at build time). */
export function Shot({
  name,
  alt,
  className = "",
  contain = false,
}: {
  name: string;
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
      {ext ? (
        <Image
          src={`/images/${name}.${ext}`}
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
