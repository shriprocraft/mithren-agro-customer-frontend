import { CategoryCard } from "@/components/home/CategoryCard";
import { ProductCard } from "@/components/products/ProductCard";
import { Heading } from "@/components/ui/typography";
import { aisleHref, shopHref } from "@/lib/browse";
import { imageShapeFor } from "@/lib/catalog-display";
import type { Category, Product, Subcategory } from "@/types/catalog";

interface AislesViewProps {
  aisles: Subcategory[];
  /** The store's categories; `listCategories` shows them after the subcategories (the whole shop). */
  categories: Category[];
  listCategories?: boolean;
  /** One category: its products that aren't in any subcategory, so none is out of reach. */
  unsorted?: Product[];
  vendorNames?: Record<string, string>;
}

const grid = "grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5";

// What a category with subcategories opens with (Organic Groceries: Rice, Pulses…), each leading to its own
// products. Everything here, pictures included, is what the Super Admin Portal has saved.
export function AislesView({ aisles, categories, listCategories, unsorted = [], vendorNames = {} }: AislesViewProps) {
  return (
    <>
      <ul aria-label="Subcategories" className={grid}>
        {aisles.map((aisle) => (
          <li key={aisle.id}>
            <CategoryCard href={aisleHref(aisle)} name={aisle.name} nameTa={aisle.name_ta} image={aisle.image} count={aisle.product_count} />
          </li>
        ))}
      </ul>
      {unsorted.length > 0 && (
        <section aria-labelledby="unsorted-title" className="mt-10">
          <Heading id="unsorted-title" variant="h2">More products</Heading>
          <ul className={`mt-4 ${grid}`}>
            {unsorted.map((product) => (
              <li key={product.id}>
                <ProductCard product={product} vendorName={vendorNames[product.vendor_id] ?? "Independent seller"} imageShape={imageShapeFor(product, categories)} sizes="(min-width: 1280px) 230px, (min-width: 640px) 33vw, 50vw" />
              </li>
            ))}
          </ul>
        </section>
      )}
      {listCategories && (
        <section aria-labelledby="all-categories-title" className="mt-10">
          <Heading id="all-categories-title" variant="h2">All categories</Heading>
          <ul className={`mt-4 ${grid}`}>
            {categories.map((category) => (
              <li key={category.id}><CategoryCard href={shopHref(category.slug)} name={category.name} image={category.image} /></li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
