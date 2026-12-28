import { cacheLife, cacheTag } from "next/cache";
import { connection } from "next/server";
import { apiBaseUrl } from "@/config/api";
import { createApiClient } from "@/lib/api-client";

// Content the Super Admin publishes (GET /site-content): About Us and policy pages, FAQs, the support
// contact details, short storefront texts and the announcements running now. Anything not published yet, or
// any failure, falls back to the text built into this app, so a page never goes blank.
//
// Pages render at request time; the content itself is cached on the server for a minute (refreshed in the
// background after that, tag "site-content"), so a Super Admin change shows within about a minute and every
// page view doesn't call the API. A failed read is never cached: the next request tries again.

export interface SitePage {
  slug: string;
  title: string;
  /** Plain text; blank lines separate paragraphs. */
  body: string;
  version: number;
  updated_at: string;
}

/** Short storefront texts; null: use the built-in text. */
export interface SiteText {
  announcement_bar: string | null;
  footer_about: string | null;
  support_intro: string | null;
  contact_intro: string | null;
}

/** The special offer line above the Combo offers: "{headline}: Available for {area} — {note}". */
export interface ComboOffer {
  headline: string;
  area: string;
  note?: string | null;
}

/** The line under the Combo offers: "Available for {area} {label}". */
export interface ComboAvailability {
  area: string;
  label?: string | null;
}

export interface SiteContent {
  pages: SitePage[];
  faqs: { id: string; question: string; answer: string }[];
  support: {
    support_email: string | null;
    support_phone: string | null;
    address: string | null;
    hours: string | null;
    /** International format, digits only (919876543210). */
    whatsapp?: string | null;
  };
  /** Missing from an API older than storefront text. */
  text?: SiteText;
  announcements: { message: string; ends_at: string }[];
  /** Null when switched off or past its last day; missing from an older API. */
  combo_offer?: ComboOffer | null;
  /** The same: null when switched off or past its last day. */
  combo_availability?: ComboAvailability | null;
}

async function fetchSiteContent(baseUrl: string): Promise<SiteContent> {
  "use cache";
  cacheLife({ stale: 60, revalidate: 60, expire: 3600 });
  cacheTag("site-content");
  return createApiClient(baseUrl).request<SiteContent>("/site-content");
}

/** The published content, or null when the API isn't configured or doesn't answer. */
export async function getSiteContent(): Promise<SiteContent | null> {
  try {
    await connection();
  } catch {
    return null; // not inside a request
  }
  if (!apiBaseUrl) return null;
  try {
    return await fetchSiteContent(apiBaseUrl);
  } catch {
    return null;
  }
}

/** One published page by its address (e.g. "privacy-policy"), or null to use the built-in text. */
export async function getSitePage(slug: string): Promise<SitePage | null> {
  return (await getSiteContent())?.pages.find((page) => page.slug === slug) ?? null;
}

/** The announcement strip's message: a running announcement, else the saved strip text, else null (built-in). */
export function announcementMessage(site: SiteContent | null): string | null {
  return site?.announcements[0]?.message || site?.text?.announcement_bar || null;
}

/** "First paragraph\n\nSecond" -> ["First paragraph", "Second"]. */
export function paragraphs(body: string): string[] {
  return body.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
}
