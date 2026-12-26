import { apiBaseUrl } from "@/config/api";
import type { ImageAsset } from "@/types/catalog";

export interface CategoryPicture {
  src: string;
  /** Resized by next/image, which only knows Cloudinary (next.config.ts); anything else is shown as uploaded. */
  optimise: boolean;
}

/**
 * The picture the Super Admin gave a category or subcategory, or null for a name-only card. Only their uploads and
 * https addresses count: a path of this site ("/images/…") is a built-in picture from an older API, never shown.
 */
export function categoryPicture(image: ImageAsset | null | undefined, apiBase: string | null = apiBaseUrl): CategoryPicture | null {
  const src = image?.src?.trim();
  if (!src) return null;
  // Without Cloudinary the API keeps uploads itself, at /static/uploads/ on its own host.
  if (src.startsWith("/static/uploads/")) return apiBase ? { src: `${new URL(apiBase).origin}${src}`, optimise: false } : null;
  if (!src.startsWith("https://")) return null;
  return { src, optimise: src.startsWith("https://res.cloudinary.com/") };
}
