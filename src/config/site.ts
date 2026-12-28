// Brand settings live here so the storefront name can change without code edits elsewhere.
export const siteConfig = {
  name: "Mithren Agro",
  legalName: "Mithren Agro Pvt. Ltd.",
  description:
    "Farm-to-home marketplace for fresh produce, organic staples, combo boxes and fertilizers.",
  locale: "en-IN",
  currency: "INR",
} as const;

/**
 * The footer's social icons. PLACEHOLDERS: each href is only the platform's own address until the official
 * Mithren Agro profile is known. TODO before launch: replace every href with the real profile. (WhatsApp uses the
 * support number instead as soon as one is saved in the Super Admin Portal or config/support.ts.)
 */
export const socialLinks = [
  { platform: "whatsapp", label: "WhatsApp", href: "https://www.whatsapp.com/" },
  { platform: "instagram", label: "Instagram", href: "https://www.instagram.com/" },
  { platform: "youtube", label: "YouTube", href: "https://www.youtube.com/" },
  { platform: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/" },
  { platform: "facebook", label: "Facebook", href: "https://www.facebook.com/" },
] as const;
export type SocialPlatform = (typeof socialLinks)[number]["platform"];

/**
 * The Agent Portal, for Agents who introduce investors: the "Go to Agent Portal" button on /agent-benefits. TODO: nothing answers at this address until the portal is built; put its final address here.
 */
export const agentPortalUrl = "https://agent.mithrenagro.com";

/** The footer's closing lines, word for word as approved (the year is part of the approved text). */
export const footerCredit = {
  copyright: "© 2026 Mithren Agro. All rights reserved.",
  ownership: "Mithren Agro is owned and operated by Mithren Agro.",
  craftedBy: "Crafted & Engineered by",
  developer: "Shri Pro Craft",
  href: "https://shriprocraft.com/",
  services: "Application Development · Technology Infrastructure · Maintenance",
} as const;
