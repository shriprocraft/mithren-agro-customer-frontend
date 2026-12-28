import type { ReactNode } from "react";
import { socialLinks, type SocialPlatform } from "@/config/site";
import { supportWhatsApp, supportWhatsAppLink } from "@/config/support";
import { cn } from "@/lib/utils";

// Each platform's own mark in white, on a circle filled with its own colour (--social-* in globals.css, used here
// only: docs/DESIGN_SYSTEM.md).
const marks: Record<SocialPlatform, ReactNode> = {
  whatsapp: (
    <>
      <path className="fill-white" d="M12.05 21.785h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" />
      <path className="fill-white" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
    </>
  ),
  instagram: (
    <>
      <g className="fill-none stroke-white" strokeWidth="2">
        <rect x="2" y="2" width="20" height="20" rx="5.8" />
        <circle cx="12" cy="12" r="4.8" />
      </g>
      <circle cx="17.7" cy="6.3" r="1.35" className="fill-white" />
    </>
  ),
  youtube: <path className="fill-white" d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12z" />,
  linkedin: <path className="fill-white" d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455zM5.337 7.433a2.062 2.062 0 1 1 0-4.128 2.062 2.062 0 0 1 0 4.128zm1.782 13.019H3.555V9h3.564z" />,
  facebook: <path className="fill-white" d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4z" />,
};

/** The circle's fill, and the glow under it on hover in the same colour. */
const fill: Record<SocialPlatform, string> = {
  whatsapp: "bg-[var(--social-whatsapp)] [--glow:var(--social-whatsapp)]",
  instagram:
    "bg-[radial-gradient(circle_at_30%_107%,var(--social-instagram-1)_5%,var(--social-instagram-2)_30%,var(--social-instagram-3)_60%,var(--social-instagram-4)_100%)] [--glow:var(--social-instagram-3)]",
  youtube: "bg-[var(--social-youtube)] [--glow:var(--social-youtube)]",
  linkedin: "bg-[var(--social-linkedin)] [--glow:var(--social-linkedin)]",
  facebook: "bg-[var(--social-facebook)] [--glow:var(--social-facebook)]",
};

/**
 * The footer's social icons, top to bottom. On hover a badge lifts, glows in its own colour and a sheen crosses it;
 * with reduced motion only the glow shows. `whatsapp`: the saved support number.
 */
export function SocialLinks({ whatsapp }: { whatsapp?: string | null }) {
  const number = whatsapp || supportWhatsApp;
  return (
    <ul aria-label="Mithren Agro on social media" className="flex shrink-0 flex-col items-center gap-2.5">
      {socialLinks.map(({ platform, label, href }) => (
        <li key={platform}>
          <a
            href={platform === "whatsapp" && number ? supportWhatsAppLink(number) : href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${label} (opens in a new tab)`}
            className={cn(
              "group/social relative grid size-11 place-items-center overflow-hidden rounded-full shadow-[var(--elevation-card)] transition duration-300 outline-none hover:-translate-y-0.5 hover:scale-105 hover:shadow-[0_10px_24px_-6px_color-mix(in_oklab,var(--glow),transparent_30%)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 motion-reduce:transition-none motion-reduce:hover:transform-none",
              fill[platform],
            )}
          >
            <span
              aria-hidden="true"
              className="absolute inset-y-0 -left-full w-3/4 -skew-x-12 bg-linear-to-r from-transparent via-white/45 to-transparent transition-[left] duration-700 group-hover/social:left-[130%] motion-reduce:hidden"
            />
            <svg viewBox="0 0 24 24" className="relative size-5" aria-hidden="true">{marks[platform]}</svg>
          </a>
        </li>
      ))}
    </ul>
  );
}
