import { Suspense } from "react";
import { PageLoading } from "@/components/layout/PageLoading";
import type { Metadata } from "next";
import { Layers, Store, Tags } from "lucide-react";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { Container } from "@/components/layout/Container";
import { AislesView } from "@/components/marketplace/AislesView";
import { Marketplace } from "@/components/marketplace/Marketplace";
import { ProductGridSkeleton } from "@/components/products/ProductGridSkeleton";
import { Heading, Text } from "@/components/ui/typography";
import { openingAisles, shopHref } from "@/lib/browse";
import { parseCriteria } from "@/lib/marketplace";
import { getSubcategories } from "@/services/subcategories";
import { getCatalog, getCategories, getProductsByCategory, getVendors } from "@/services/catalog";

export const metadata: Metadata = { title: "Shop" };

/** The page's query string (a repeated parameter counts once, as URLSearchParams.get reads it). */
function toSearchParams(params: Awaited<PageProps<"/products">["searchParams"]>): URLSearchParams {
  return new URLSearchParams(Object.entries(params).flatMap(([key, value]) => (value === undefined ? [] : [[key, Array.isArray(value) ? (value[0] ?? "") : value]])));
}

// Opening the shop, or a category with subcategories (Organic Groceries), shows the subcategories first; a
// subcategory, a search or any filter shows products. Without subcategories it is the product list.
async function ProductsPageContent({ searchParams }: Pick<PageProps<"/products">, "searchParams">) {
  const [params, categories, aisles] = await Promise.all([searchParams, getCategories(), getSubcategories()]);
  const criteria = parseCriteria(toSearchParams(params), categories.map((c) => c.slug), aisles.map((a) => a.slug));
  const opening = openingAisles(criteria, aisles);

  if (opening.length > 0) {
    const category = categories.find((c) => c.slug === criteria.categories[0]);
    const [inCategory, vendors] = category ? await Promise.all([getProductsByCategory(category.slug), getVendors()]) : [[], []];
    return (
      <main id="main-content" className="flex-1">
        <Container className="pt-4 pb-10 sm:py-8">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, ...(category ? [{ label: "Shop", href: "/products" }, { label: category.name }] : [{ label: "Shop" }])]} />
          <Heading as="h1" variant="h1" className="mt-2 text-[1.625rem] sm:mt-3 sm:text-4xl">{category?.name ?? "Shop"}</Heading>
          <Text variant="muted" className="mt-1.5 max-w-2xl sm:text-base">Choose a section to see its products, or search for exactly what you need.</Text>
          <div className="mt-5 min-h-svh sm:mt-7">
            <AislesView
              aisles={opening}
              categories={categories}
              listCategories={!category}
              unsorted={inCategory.filter((product) => !product.subcategory)}
              vendorNames={Object.fromEntries(vendors.map((v) => [v.id, v.name]))}
            />
          </div>
        </Container>
      </main>
    );
  }

  const [products, vendors] = await Promise.all([getCatalog(), getVendors()]);
  const aisle = criteria.subcategories.length === 1 ? aisles.find((a) => a.slug === criteria.subcategories[0]) : undefined;
  const category = !aisle && criteria.categories.length === 1 ? categories.find((c) => c.slug === criteria.categories[0]) : undefined;
  const aisleCategory = aisle && categories.find((c) => c.slug === aisle.category_slug);
  const vendorNames = Object.fromEntries(vendors.map((v) => [v.id, v.name]));
  // The summary beside the heading uses counts from the catalogue itself, nothing more.
  const sellerCount = new Set(products.map((p) => p.vendor_id)).size;
  const stats = [
    { Icon: Tags, value: products.length, label: "listings" },
    { Icon: Layers, value: categories.length, label: "categories" },
    { Icon: Store, value: sellerCount, label: "sellers" },
  ];

  return (
    <main id="main-content" className="flex-1">
      <Container className="pt-4 pb-8 sm:py-8">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            ...(category ? [{ label: "Shop", href: "/products" }, { label: category.name }] : aisle ? [{ label: aisleCategory?.name ?? "Shop", href: shopHref(aisle.category_slug) }, { label: aisle.name }] : [{ label: "Shop" }]),
          ]}
        />
        <div className="mt-2 flex flex-col gap-4 sm:mt-3 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
          <div className="max-w-2xl">
            <Heading as="h1" variant="h1" className="text-[1.625rem] sm:text-4xl">{aisle?.name ?? category?.name ?? "Shop the marketplace"}</Heading>
            <Text variant="muted" className="mt-1.5 sm:text-base">
              {aisle?.name_ta && <span lang="ta" className="block">{aisle.name_ta}</span>}
              {aisle ? "Compare packs and prices, then add what you need to your cart." : (category?.short_description || "Search, pick a category, sort or filter.")}
            </Text>
          </div>
          <dl aria-label="Marketplace at a glance" className="grid shrink-0 grid-cols-3 divide-x divide-border rounded-2xl border border-border bg-soft py-2.5 sm:max-w-md lg:w-96">
            {stats.map(({ Icon, value, label }) => (
              <div key={label} className="flex flex-col items-center gap-0.5 px-2 text-center sm:flex-row sm:justify-center sm:gap-2.5">
                <Icon className="size-4 text-brand max-sm:hidden" aria-hidden="true" />
                {/* dt before dd as <dl> requires; flex-col-reverse puts the number on top. */}
                <div className="flex flex-col-reverse">
                  <dt className="mt-0.5 text-xs text-muted-foreground">{label}</dt>
                  <dd className="font-heading text-lg leading-none font-semibold sm:text-xl">{value}</dd>
                </div>
              </div>
            ))}
          </dl>
        </div>
        <div className="mt-4 sm:mt-6">
          {/* The results read the URL, so they render on the client inside this boundary. */}
          {/* At least a screen tall, so navigations here start at the top (see ProductDetailSkeleton). */}
          <Suspense fallback={<ProductGridSkeleton className="min-h-svh" />}>
            <Marketplace products={products} categories={categories} vendorNames={vendorNames} subcategories={aisles} />
          </Suspense>
        </div>
      </Container>
    </main>
  );
}

// The catalogue comes live from the backend on every request, so it loads inside this boundary.
export default function ProductsPage({ searchParams }: PageProps<"/products">) {
  return (
    <Suspense fallback={<PageLoading label="Loading products…" />}>
      <ProductsPageContent searchParams={searchParams} />
    </Suspense>
  );
}
