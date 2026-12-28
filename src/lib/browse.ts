import { criteriaToSearch, type MarketplaceCriteria } from "@/lib/marketplace";
import type { CategorySlug, Subcategory } from "@/types/catalog";

// Category links point at the marketplace (/products), which reads its filters from the URL, so they
// work as plain links from any page and from server components.
export type BrowseCategory = CategorySlug | "all";

export function shopHref(category: BrowseCategory = "all"): string {
  return category === "all" ? "/products" : `/products?category=${category}`;
}

/** One aisle's products: /products?category=groceries&subcategory=rice */
export function aisleHref(aisle: Pick<Subcategory, "slug" | "category_slug">): string {
  return `/products?category=${aisle.category_slug}&subcategory=${aisle.slug}`;
}

/** A category's products that are in no subcategory: /products?category=groceries&view=other */
export function otherProductsHref(category: CategorySlug): string {
  return `${shopHref(category)}&view=other`;
}

/** Category addresses that were renamed. Old links work whichever of the two the API lists. */
const RENAMED: Record<string, string> = { "organic-groceries": "groceries", groceries: "organic-groceries" };

/** A `category` parameter with renamed addresses replaced by the ones in use, or null when nothing needs replacing. */
export function currentCategories(parameter: string | null, live: readonly string[]): string | null {
  if (!parameter) return null;
  const slugs = parameter.split(",");
  const current = slugs.map((slug) => (!live.includes(slug) && live.includes(RENAMED[slug] ?? "") ? RENAMED[slug]! : slug));
  return current.some((slug, index) => slug !== slugs[index]) ? [...new Set(current)].join(",") : null;
}

/** Whether /products opens with the main categories: nothing is searched, chosen or sorted. */
export function isShopFront(criteria: MarketplaceCriteria): boolean {
  return criteriaToSearch(criteria) === "";
}

/**
 * The subcategories a category opens with instead of a product list, when only that category is chosen. Empty: show
 * products, as for any search, filter, sort or subcategory, and for a category without subcategories.
 */
export function openingAisles(criteria: MarketplaceCriteria, aisles: Subcategory[]): Subcategory[] {
  const search = criteriaToSearch(criteria);
  const [category] = criteria.categories;
  return category && search === `?category=${category}` ? aisles.filter((aisle) => aisle.category_slug === category) : [];
}
