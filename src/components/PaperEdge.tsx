import { useId } from "react";

export function PaperEdge({
  color,
  flip = false,
  size = "md",
  className = "",
}: {
  color: string;
  flip?: boolean;
  size?: "sm" | "md";
  className?: string;
}) {
  const id = useId();

  if (size === "sm") {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none w-full overflow-hidden leading-none ${
          flip ? "rotate-180" : ""
        } ${className}`}
      >
        <svg className="block h-2.5 w-full sm:h-3">
          <defs>
            <pattern id={id} width="24" height="12" patternUnits="userSpaceOnUse">
              <path d="M0,12 L0,6 Q6,0 12,6 T24,6 L24,12 Z" fill={color} />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${id})`} />
        </svg>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none w-full overflow-hidden leading-none ${
        flip ? "rotate-180" : ""
      } ${className}`}
    >
      <svg
        viewBox="0 0 1200 28"
        preserveAspectRatio="none"
        className="block h-5 w-full sm:h-7"
      >
        <path
          d="M0,28 L0,14 Q30,0 60,14 T120,14 T180,14 T240,14 T300,14 T360,14 T420,14 T480,14 T540,14 T600,14 T660,14 T720,14 T780,14 T840,14 T900,14 T960,14 T1020,14 T1080,14 T1140,14 T1200,14 L1200,28 Z"
          fill={color}
        />
      </svg>
    </div>
  );
}
