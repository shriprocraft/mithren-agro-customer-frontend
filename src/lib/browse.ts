import { criteriaToSearch, type MarketplaceCriteria } from "@/lib/marketplace";
import type { CategorySlug, Subcategory } from "@/types/catalog";

// Category links point at the marketplace (/products), which reads its filters from the URL, so they
// work as plain links from any page and from server components.
export type BrowseCategory = CategorySlug | "all";

export function shopHref(category: BrowseCategory = "all"): string {
  return category === "all" ? "/products" : `/products?category=${category}`;
}

/** One aisle's products: /products?category=organic-groceries&subcategory=rice */
export function aisleHref(aisle: Pick<Subcategory, "slug" | "category_slug">): string {
  return `/products?category=${aisle.category_slug}&subcategory=${aisle.slug}`;
}

/**
 * The subcategories /products opens with instead of a product list: all of them when nothing is chosen, or
 * one category's when only that category is (Organic Groceries). Empty: show products, as for any search,
 * filter, sort or subcategory, and for a category without subcategories.
 */
export function openingAisles(criteria: MarketplaceCriteria, aisles: Subcategory[]): Subcategory[] {
  const search = criteriaToSearch(criteria);
  if (search === "") return aisles;
  const [category] = criteria.categories;
  return category && search === `?category=${category}` ? aisles.filter((aisle) => aisle.category_slug === category) : [];
}
