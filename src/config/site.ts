// Brand settings live here so the storefront name can change without code edits elsewhere.
export const siteConfig = {
  name: "Mithren Agro",
  legalName: "Mithren Agro Pvt. Ltd.",
  description:
    "Farm-to-home marketplace for fresh produce, organic staples, combo boxes, fertilizers and apparel.",
  locale: "en-IN",
  currency: "INR",
} as const;

/** The footer's closing lines, word for word as approved (the year is part of the approved text). */
export const footerCredit = {
  copyright: "© 2026 Mithren Agro. All rights reserved.",
  ownership: "Mithren Agro is owned and operated by Mithren Agro.",
  craftedBy: "Crafted & Engineered by",
  developer: "Shri Pro Craft",
  href: "https://shriprocraft.com/",
  services: "Application Development · Technology Infrastructure · Maintenance",
} as const;
