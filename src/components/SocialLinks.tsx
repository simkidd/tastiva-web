"use client";
import type { ReactNode } from "react";
import { useOffers } from "@/hooks/useOffers";
import { networks, userName, type Network, type Offers } from "@/lib/offers";
import { WhatsAppLink } from "./WhatsAppLink";

const drawings: Record<Network["id"] | "whatsapp", ReactNode> = {
  instagram: (
    <>
      <rect width="20" height="20" x="2" y="2" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </>
  ),
  x: <path d="M4 4l16 16M20 4L4 20" />,
  tiktok: <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />,
  facebook: (
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  ),
  whatsapp: (
    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z" />
  ),
};

const icon = (id: keyof typeof drawings) => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {drawings[id]}
  </svg>
);

const link = (name: string) => ({
  target: "_blank",
  rel: "noreferrer",
  "aria-label": `Tastiva on ${name}`,
  className:
    "grid size-10 place-items-center rounded-xl border border-white/15 bg-white/5 text-white/85 transition-colors hover:border-mango hover:bg-mango hover:text-cocoa",
});

/** Icons for every network with a username, then WhatsApp. */
export function SocialIcons({ social }: { social: Offers["social"] }) {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {networks.map((n) => {
        const user = userName(n, social[n.id]);
        return (
          user && (
            <a key={n.id} href={`https://www.${n.url}${user}`} {...link(n.name)}>
              {icon(n.id)}
            </a>
          )
        );
      })}
      <WhatsAppLink {...link("WhatsApp")}>{icon("whatsapp")}</WhatsAppLink>
    </div>
  );
}

export function SocialLinks() {
  return <SocialIcons social={useOffers().offers.social} />;
}
