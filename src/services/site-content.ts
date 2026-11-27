import { connection } from "next/server";
import { apiBaseUrl } from "@/config/api";
import { createApiClient } from "@/lib/api-client";

// Content the Super Admin publishes (GET /site-content): About Us and policy pages, FAQs and the support
// contact details. Anything not published yet, or any failure, falls back to the text built into this app,
// so a page never goes blank. Read at request time on the server.

export interface SitePage {
  slug: string;
  title: string;
  /** Plain text; blank lines separate paragraphs. */
  body: string;
  version: number;
  updated_at: string;
}

export interface SiteContent {
  pages: SitePage[];
  faqs: { id: string; question: string; answer: string }[];
  support: { support_email: string | null; support_phone: string | null; address: string | null; hours: string | null };
  announcements: { message: string; ends_at: string }[];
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
    return await createApiClient(apiBaseUrl).request<SiteContent>("/site-content");
  } catch {
    return null;
  }
}

/** One published page by its address (e.g. "privacy-policy"), or null to use the built-in text. */
export async function getSitePage(slug: string): Promise<SitePage | null> {
  return (await getSiteContent())?.pages.find((page) => page.slug === slug) ?? null;
}

/** "First paragraph\n\nSecond" -> ["First paragraph", "Second"]. */
export function paragraphs(body: string): string[] {
  return body.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
}
