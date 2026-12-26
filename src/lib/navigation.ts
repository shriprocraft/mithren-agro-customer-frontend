import { shopHref } from "@/lib/browse";
import type { Category } from "@/types/catalog";

// "Shop by category" lists the categories switched on in the Super Admin Portal, in their saved order. The core nine:
// Spinach, Vegetables, Fruits, Organic Groceries, Oil, Cosmetics, Fancy Items, Women Apparels,
// Fertilizers. Each opens the marketplace filtered to that category. The combo sections have their
// own homepage sections and footer links, so they are not tiles here.
export interface ShopLink {
  href: string;
  name: string;
  category: Category;
}

export function shopLinks(categories: Category[]): ShopLink[] {
  return categories.map((category) => ({
    href: shopHref(category.slug),
    name: category.name,
    category,
  }));
}
