import Image from "next/image";
import Link from "next/link";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col bg-cream">
      <header className="border-b border-cocoa/10 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-center px-4 py-3.5 sm:px-6 lg:justify-start">
          <Link href="/" className="transition-opacity hover:opacity-85">
            <Image src="/logo.svg" alt="Tastiva home" width={1000} height={508} priority className="h-auto w-28 sm:w-36" />
          </Link>
          {/* <Link
            href="/shop"
            className="btn btn-sm border border-cocoa/15 bg-white text-cocoa hover:bg-stone"
          >
            ← Back to shop
          </Link> */}
        </div>
      </header>
      <main className="flex flex-1 flex-col bg-doodle">{children}</main>
      <footer className="border-t border-cocoa/10 bg-white px-4 py-5 text-center text-sm">
        Tastiva · Fresh produce, meals, sips, bakes &amp; treats
      </footer>
    </div>
  );
}
