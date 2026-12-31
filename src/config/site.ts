// Brand settings live here so the storefront name can change without code edits elsewhere.
export const siteConfig = {
  name: "Mithren Agro",
  /** The storefront's one public address; customer. redirects to it. */
  url: "https://www.mithrenagro.com",
  legalName: "Mithren Agro Pvt. Ltd.",
  description:
    "Farm-to-home marketplace for fresh produce, organic staples, combo boxes and fertilizers.",
  locale: "en-IN",
  currency: "INR",
} as const;

/**
 * Mithren Agro's own accounts (from the owner, 31 Dec 2026): the footer's social icons, and `sameAs` in the homepage's
 * structured data. A support number saved in the Super Admin Portal (or config/support.ts) replaces the WhatsApp one.
 */
export const socialLinks = [
  { platform: "whatsapp", label: "WhatsApp", href: "https://wa.me/917010580848" },
  { platform: "instagram", label: "Instagram", href: "https://www.instagram.com/mithrenagro/" },
  { platform: "youtube", label: "YouTube", href: "https://www.youtube.com/@MithrenAgro" },
  { platform: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/in/mithren-agro-79a0a5450/" },
  { platform: "facebook", label: "Facebook", href: "https://www.facebook.com/profile.php?id=61596656160650" },
] as const;
export type SocialPlatform = (typeof socialLinks)[number]["platform"];

/** The footer's closing lines, word for word as approved (the year is part of the approved text). */
export const footerCredit = {
  copyright: "© 2026 Mithren Agro. All rights reserved.",
  ownership: "Mithren Agro is owned and operated by Mithren Agro.",
  craftedBy: "Crafted & Engineered by",
  developer: "Shri Pro Craft",
  href: "https://shriprocraft.com/",
  services: "Application Development · Technology Infrastructure · Maintenance",
} as const;
