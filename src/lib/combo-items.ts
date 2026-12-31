import type { ImageAsset, Product } from "@/types/catalog";

/** One line of a combo box's contents, as its tile lists it. */
export interface ComboItem {
  /** Unique in the box (the same product can be in it in two pack sizes). */
  key: string;
  name: string;
  /** "2 × 1 kg" */
  amount: string;
  /** The product's page and picture, while it is in the catalogue. */
  productId?: string;
  image?: ImageAsset;
}

/**
 * What is in a box. The API sends each line's text (`bundle_contents`) and its product (`bundle_items`) in the same
 * order; the product, when it is on sale, adds the picture and the exact name (which may itself contain ", ").
 */
export function comboItems(box: Product, products: ReadonlyMap<string, Product>): ComboItem[] {
  return (box.bundle_contents ?? []).map((line, index) => {
    const item = box.bundle_items?.[index];
    const product = item && products.get(item.product_id);
    const cut = product && line.startsWith(`${product.name}, `) ? product.name.length : line.indexOf(", ");
    return {
      key: `${index}:${line}`,
      name: cut < 0 ? line : line.slice(0, cut),
      amount: cut < 0 ? "" : line.slice(cut + 2),
      ...(product && { productId: product.id, image: product.images[0] }),
    };
  });
}
