import { Suspense, type ReactNode } from "react";
import { PageLoading } from "@/components/layout/PageLoading";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Layers, Store, Tags } from "lucide-react";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { Container } from "@/components/layout/Container";
import { ShelfProducts, ShelfTiles } from "@/components/marketplace/AislesView";
import { Marketplace } from "@/components/marketplace/Marketplace";
import { ProductGridSkeleton } from "@/components/products/ProductGridSkeleton";
import { Heading, Text } from "@/components/ui/typography";
import { aisleHref, currentCategories, isShopFront, openingAisles, otherProductsHref, shopHref } from "@/lib/browse";
import { shopLinks } from "@/lib/navigation";
import { parseCriteria } from "@/lib/marketplace";
import { getSubcategories } from "@/services/subcategories";
import { getCatalog, getCategories, getProducts, getProductsByCategory, getVendors } from "@/services/catalog";

export const metadata: Metadata = { title: "Shop" };

/** The page's query string (a repeated parameter counts once, as URLSearchParams.get reads it). */
function toSearchParams(params: Awaited<PageProps<"/products">["searchParams"]>): URLSearchParams {
  return new URLSearchParams(Object.entries(params).flatMap(([key, value]) => (value === undefined ? [] : [[key, Array.isArray(value) ? (value[0] ?? "") : value]])));
}

interface ShelfPageProps {
  title: string;
  text: string;
  trail: { label: string; href?: string }[];
  children: ReactNode;
}

function ShelfPage({ title, text, trail, children }: ShelfPageProps) {
  return (
    <main id="main-content" className="flex-1">
      <Container className="pt-4 pb-10 sm:py-8">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, ...trail]} />
        <Heading as="h1" variant="h1" className="mt-2 text-[1.625rem] sm:mt-3 sm:text-4xl">{title}</Heading>
        <Text variant="muted" className="mt-1.5 max-w-2xl sm:text-base">{text}</Text>
        <div className="mt-5 min-h-svh sm:mt-7">{children}</div>
      </Container>
    </main>
  );
}

// Main categories, then subcategories, then products: the shop opens with the store's own categories, a category with
// its subcategories, and only a subcategory, a search or a filter shows products. A category without subcategories
// goes straight to its products, and products in no subcategory have a tile of their own, so none is out of reach.
async function ProductsPageContent({ searchParams }: Pick<PageProps<"/products">, "searchParams">) {
  const [params, categories, aisles] = await Promise.all([searchParams, getCategories(), getSubcategories()]);
  const query = toSearchParams(params);
  const renamed = currentCategories(query.get("category"), categories.map((c) => c.slug));
  if (renamed) {
    query.set("category", renamed);
    redirect(`/products?${query}`);
  }
  const criteria = parseCriteria(query, categories.map((c) => c.slug), aisles.map((a) => a.slug));

  const ownCategories = categories.filter((c) => !c.seller_made);
  if (isShopFront(criteria) && ownCategories.length > 0) {
    const products = await getProducts();
    const tiles = shopLinks(ownCategories).map(({ href, name, category }) => ({ href, name, image: category.image, count: products.filter((p) => p.category_id === category.id).length }));
    return (
      <ShelfPage title="Shop" text="Choose a category, or search for exactly what you need." trail={[{ label: "Shop" }]}>
        <ShelfTiles label="Categories" tiles={tiles} />
      </ShelfPage>
    );
  }

  const opening = openingAisles(criteria, aisles);
  const opened = opening.length > 0 ? categories.find((c) => c.slug === criteria.categories[0]) : undefined;
  if (opened) {
    const others = (await getProductsByCategory(opened.slug)).filter((product) => !product.subcategory);
    const otherName = `Other ${opened.name.toLowerCase()}`;
    const shop = { label: "Shop", href: "/products" };
    if (query.get("view") === "other" && others.length > 0) {
      const vendors = await getVendors();
      return (
        <ShelfPage title={otherName} text="Compare packs and prices, then add what you need to your cart." trail={[shop, { label: opened.name, href: shopHref(opened.slug) }, { label: otherName }]}>
          <ShelfProducts products={others} categories={categories} vendorNames={Object.fromEntries(vendors.map((v) => [v.id, v.name]))} />
        </ShelfPage>
      );
    }
    const tiles = opening.map((aisle) => ({ href: aisleHref(aisle), name: aisle.name, nameTa: aisle.name_ta, image: aisle.image, count: aisle.product_count }));
    return (
      <ShelfPage title={opened.name} text="Choose a section to see its products, or search for exactly what you need." trail={[shop, { label: opened.name }]}>
        <ShelfTiles label="Subcategories" tiles={others.length > 0 ? [...tiles, { href: otherProductsHref(opened.slug), name: otherName, count: others.length }] : tiles} />
      </ShelfPage>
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
            ...(category ? [{ label: "Shop", href: "/products" }, { label: category.name }] : aisle ? [{ label: "Shop", href: "/products" }, { label: aisleCategory?.name ?? "Category", href: shopHref(aisle.category_slug) }, { label: aisle.name }] : [{ label: "Shop" }]),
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
