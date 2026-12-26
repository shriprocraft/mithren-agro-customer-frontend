import type { ReactNode } from "react";
import { socialLinks, type SocialPlatform } from "@/config/site";
import { supportWhatsApp, supportWhatsAppLink } from "@/config/support";
import { cn } from "@/lib/utils";

// Each platform's own mark in its own colours (--social-* in globals.css, used here only: docs/DESIGN_SYSTEM.md).
const marks: Record<SocialPlatform, ReactNode> = {
  whatsapp: (
    <>
      <path className="fill-[var(--social-whatsapp)]" d="M12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0 0 20.463 3.488 11.815 11.815 0 0 0 12.05 0z" />
      <path className="fill-white" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
    </>
  ),
  instagram: (
    <>
      <defs>
        <radialGradient id="social-instagram" cx="0.3" cy="1.07" r="1.1">
          <stop offset="0.05" className="[stop-color:var(--social-instagram-1)]" />
          <stop offset="0.3" className="[stop-color:var(--social-instagram-2)]" />
          <stop offset="0.6" className="[stop-color:var(--social-instagram-3)]" />
          <stop offset="1" className="[stop-color:var(--social-instagram-4)]" />
        </radialGradient>
      </defs>
      <rect width="24" height="24" rx="6.5" fill="url(#social-instagram)" />
      <g className="fill-none stroke-white" strokeWidth="1.8">
        <rect x="4.6" y="4.6" width="14.8" height="14.8" rx="4.4" />
        <circle cx="12" cy="12" r="3.6" />
      </g>
      <circle cx="16.4" cy="7.6" r="1.05" className="fill-white" />
    </>
  ),
  youtube: (
    <>
      <path className="fill-[var(--social-youtube)]" d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814z" />
      <path className="fill-white" d="M9.545 15.568V8.432L15.818 12z" />
    </>
  ),
  linkedin: (
    <>
      <rect width="24" height="24" rx="4" className="fill-[var(--social-linkedin)]" />
      <path className="fill-white" d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455zM5.337 7.433a2.062 2.062 0 1 1 0-4.128 2.062 2.062 0 0 1 0 4.128zm1.782 13.019H3.555V9h3.564z" />
    </>
  ),
};

/** The soft glow under each icon on hover, in its own colour. */
const glow: Record<SocialPlatform, string> = {
  whatsapp: "[--glow:var(--social-whatsapp)]",
  instagram: "[--glow:var(--social-instagram-3)]",
  youtube: "[--glow:var(--social-youtube)]",
  linkedin: "[--glow:var(--social-linkedin)]",
};

/** The footer's social icons: full-colour marks on polished white tiles. `whatsapp`: the saved support number. */
export function SocialLinks({ whatsapp }: { whatsapp?: string | null }) {
  const number = whatsapp || supportWhatsApp;
  return (
    <ul aria-label="Mithren Agro on social media" className="flex items-center gap-3">
      {socialLinks.map(({ platform, label, href }) => (
        <li key={platform}>
          <a
            href={platform === "whatsapp" && number ? supportWhatsAppLink(number) : href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${label} (opens in a new tab)`}
            className={cn(
              "grid size-12 place-items-center rounded-2xl bg-linear-to-b from-white to-soft shadow-[inset_0_1px_0_white,var(--elevation-card)] ring-1 ring-border transition duration-300 outline-none hover:-translate-y-1 hover:shadow-[inset_0_1px_0_white,0_12px_26px_-8px_color-mix(in_oklab,var(--glow),transparent_45%)] hover:ring-gold/60 focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none motion-reduce:hover:translate-y-0",
              glow[platform],
            )}
          >
            <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">{marks[platform]}</svg>
          </a>
        </li>
      ))}
    </ul>
  );
}
