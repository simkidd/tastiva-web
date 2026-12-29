import { PaperEdge } from "./PaperEdge";

const toneColors: [string, string][] = [
  ["bg-pink", "#F02D78"],
  ["bg-cocoa", "#39242D"],
  ["bg-mango", "#FFB800"],
  ["bg-grape", "#8515A8"],
  ["bg-leaf", "#16852B"],
];

export function PageHead({
  title,
  sub,
  tone = "bg-pink text-white",
  eyebrow,
}: {
  title: string;
  sub: string;
  tone?: string;
  eyebrow?: string;
}) {
  const edgeColor = toneColors.find(([cls]) => tone.includes(cls))?.[1] ?? "#F02D78";

  return (
    <div className="relative mb-5 sm:mb-7">
      <div className={`pagehead-doodle px-4 py-10 text-center sm:py-14 ${tone}`}>
        <div className="relative z-10 mx-auto max-w-3xl">
          {eyebrow && (
            <span className="sticker mb-3 bg-mango text-cocoa">
              {eyebrow}
            </span>
          )}
          <h1 className="text-4xl sm:text-6xl md:text-7xl">{title}</h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed opacity-90 sm:text-base">
            {sub}
          </p>
        </div>
      </div>
      <PaperEdge color={edgeColor} flip className="absolute inset-x-0 -bottom-5 sm:-bottom-7" />
    </div>
  );
}

export const card = "rounded-3xl border border-cocoa/10 bg-white p-5 shadow-xs sm:p-6";
export const input = "min-h-12 w-full rounded-xl border border-cocoa/15 bg-white px-4 py-2.5 text-sm text-cocoa placeholder:text-cocoa/45 transition-colors focus:border-grape focus:outline-none";
