import { useEffect, useRef } from "react";

/** For a row of links wider than a phone: slides it so the current link can be seen. */
export function useCurrentInView<T extends HTMLElement>(current?: string) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const row = ref.current;
    const link = row?.querySelector<HTMLElement>("[aria-current]");
    if (row && link)
      row.scrollTo({
        left: link.offsetLeft - (row.clientWidth - link.offsetWidth) / 2,
        behavior: "smooth",
      });
  }, [current]);
  return ref;
}
