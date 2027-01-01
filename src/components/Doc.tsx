import type { PageArt } from "./page-art";
import { card, PageHead } from "./ui";

export function Doc({
  title,
  sub,
  art,
  sections,
  draft = false,
}: {
  title: string;
  sub: string;
  art: PageArt;
  sections: [string, string][];
  draft?: boolean;
}) {
  return (
    <>
      <PageHead title={title} sub={sub} art={art} slim />
      <div className="mx-auto max-w-3xl space-y-5 px-4 py-8 sm:px-6 sm:py-12">
        <div className="space-y-4">
          {sections.map(([h, body], i) => (
            <section key={h} className={card}>
              <div className="mb-2 flex items-center gap-3">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-blush font-display text-xs font-bold text-pink">
                  {i + 1}
                </span>
                <h2 className="text-2xl sm:text-3xl">{h}</h2>
              </div>
              <p className="text-sm leading-relaxed text-cocoa/80 sm:text-base">{body}</p>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
