import { CategoryCard } from "@/components/home/CategoryCard";
import { ProductCard } from "@/components/products/ProductCard";
import { imageShapeFor } from "@/lib/catalog-display";
import type { Category, ImageAsset, Product } from "@/types/catalog";

/** One tile: a main category, a subcategory, or a category's remaining products. */
export interface ShelfTile {
  href: string;
  name: string;
  nameTa?: string;
  image?: ImageAsset;
  count?: number;
}

const grid = "grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5";

// One level of the shop: main categories, then a category's subcategories. Names and pictures are what the Super
// Admin Portal has saved.
export function ShelfTiles({ label, tiles }: { label: string; tiles: ShelfTile[] }) {
  return (
    <ul aria-label={label} className={grid}>
      {tiles.map((tile) => <li key={tile.href}><CategoryCard {...tile} /></li>)}
    </ul>
  );
}

// The products of a category that are in none of its subcategories.
export function ShelfProducts({ products, categories, vendorNames }: { products: Product[]; categories: Category[]; vendorNames: Record<string, string> }) {
  return (
    <ul aria-label="Products" className={grid}>
      {products.map((product) => (
        <li key={product.id}>
          <ProductCard product={product} vendorName={vendorNames[product.vendor_id] ?? "Independent seller"} imageShape={imageShapeFor(product, categories)} sizes="(min-width: 1280px) 230px, (min-width: 640px) 33vw, 50vw" />
        </li>
      ))}
    </ul>
  );
}
