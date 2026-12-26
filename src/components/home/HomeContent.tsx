import { AboutSection } from "@/components/home/AboutSection";
import { CategoryGrid } from "@/components/home/CategoryGrid";
import { ComboOffersSection } from "@/components/home/ComboOffersSection";
import { HeroSection } from "@/components/home/HeroSection";
import { VideoSection } from "@/components/home/VideoSection";
import { Container } from "@/components/layout/Container";
import { HeaderSearch } from "@/components/layout/HeaderSearch";
import { groceryBoxes } from "@/lib/bundles";
import { getCategories, getComboBoxes, getProducts, getVendors } from "@/services/catalog";
import { getSiteContent } from "@/services/site-content";

// The announcement bar (layout) and then the hero, with the header laid over its photograph and the
// benefits strip along its bottom; About Mithren Agro and the two video cards; the store search,
// directly above Shop by category; and Combo offers. Investor
// Opportunities has its own page (/investors), linked from the hero and footer. The search here replaces the header search on this page only (SiteHeader hides its own
// while #home-search is present); both use the same component and URL.
export async function HomeContent() {
  const [categories, vendors, products, boxes, site] = await Promise.all([
    getCategories(),
    getVendors(),
    getProducts(),
    getComboBoxes(),
    getSiteContent(),
  ]);

  const vendorNames = Object.fromEntries(vendors.map((vendor) => [vendor.id, vendor.name]));
  const productCounts = Object.fromEntries(
    categories.map((category) => [category.id, products.filter((p) => p.category_id === category.id).length]),
  );

  // The store's own categories that the Super Admin has switched on; names typed by sellers stay in the shop's filter.
  const ownCategories = categories.filter((category) => !category.seller_made);

  return (
    <main id="main-content" className="flex-1">
      <HeroSection />
      <AboutSection />
      <VideoSection />
      <section id="home-search" aria-label="Search products" className="scroll-mt-4 pt-4 sm:pt-6 lg:scroll-mt-32">
        <Container>
          <HeaderSearch size="large" className="mx-auto max-w-2xl" />
        </Container>
      </section>
      <CategoryGrid categories={ownCategories} productCounts={productCounts} />
      <ComboOffersSection boxes={groceryBoxes(boxes, products, categories)} offer={site?.combo_offer} vendorNames={vendorNames} />
    </main>
  );
}
