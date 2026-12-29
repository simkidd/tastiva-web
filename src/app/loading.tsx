import Image from "next/image";

export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex min-h-dvh flex-col items-center justify-center gap-5 px-4"
    >
      <Image
        src="/logo.svg"
        alt="Tastiva"
        width={1000}
        height={508}
        priority
        className="h-auto w-36 sm:w-44 motion-safe:animate-pulse"
      />
      <div className="flex items-center gap-2" aria-hidden="true">
        <span className="size-2.5 rounded-full bg-pink motion-safe:animate-bounce [animation-delay:-0.3s]" />
        <span className="size-2.5 rounded-full bg-mango motion-safe:animate-bounce [animation-delay:-0.15s]" />
        <span className="size-2.5 rounded-full bg-leaf motion-safe:animate-bounce" />
      </div>
      <span className="sr-only">Loading…</span>
    </div>
  );
}
