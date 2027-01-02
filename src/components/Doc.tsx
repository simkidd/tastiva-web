import Link from "next/link";
import type { ReactNode } from "react";
import type { PageArt } from "./page-art";
import { PageHead } from "./ui";

const policies = [
  ["/returns", "Returns"],
  ["/privacy", "Privacy"],
  ["/terms", "Terms"],
];

/** A policy page, with links to the others. */
export function Doc({
  title,
  path,
  art,
  sections,
}: {
  title: string;
  path: string;
  art: PageArt;
  sections: [string, ReactNode][];
}) {
  return (
    <>
      <PageHead title={title} art={art} slim />
      <div className="mx-auto grid max-w-6xl gap-5 px-4 pt-6 pb-16 md:px-6 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-12 lg:pt-9">
        <nav aria-label="Policies" className="flex gap-1 lg:flex-col">
          {policies.map(([href, name]) => (
            <Link
              key={href}
              href={href}
              aria-current={href === path ? "page" : undefined}
              className="flex min-h-11 items-center rounded-xl px-3.5 font-bold hover:bg-[#F3EBE8] aria-[current]:bg-cocoa aria-[current]:text-white"
            >
              {name}
            </Link>
          ))}
        </nav>
        <article className="max-w-[65ch] space-y-8">
          {sections.map(([heading, body]) => (
            <section key={heading}>
              <h2 className="text-[28px]">{heading}</h2>
              <p className="mt-2 leading-relaxed">{body}</p>
            </section>
          ))}
        </article>
      </div>
    </>
  );
}
