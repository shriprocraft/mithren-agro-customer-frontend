import { connection } from "next/server";
import { apiBaseUrl, apiEndpoints } from "@/config/api";
import { createApiClient } from "@/lib/api-client";
import type { Subcategory } from "@/types/catalog";

/**
 * The active subcategories, in display order, read live like the rest of the catalogue. An empty list when
 * none are set up, or when the API doesn't answer or is older than subcategories: the shop then shows its
 * product list as before. (If the whole API is down, the catalogue reads show the error.)
 */
export async function getSubcategories(): Promise<Subcategory[]> {
  try {
    await connection();
  } catch {
    return []; // not inside a request
  }
  if (!apiBaseUrl) return [];
  try {
    return (await createApiClient(apiBaseUrl).request<{ subcategories: Subcategory[] }>(apiEndpoints.catalog.subcategories)).subcategories;
  } catch {
    return [];
  }
}
