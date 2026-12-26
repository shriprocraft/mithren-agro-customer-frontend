import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { HomeContent } from "@/components/home/HomeContent";
import { completedProjects } from "@/config/completed-projects";
import { categoryPicture } from "@/lib/category-picture";
import { AppProviders } from "@/context/AppProviders";
import { aisleHref, openingAisles } from "@/lib/browse";
import { applyCriteria, criteriaToSearch, emptyCriteria, parseCriteria } from "@/lib/marketplace";
import { searchQuery } from "@/services/catalog-search";
import type { Category, Product, Subcategory } from "@/types/catalog";

const nav = vi.hoisted(() => ({ params: "" }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn(), prefetch: vi.fn() }),
  usePathname: () => "/products",
  useSearchParams: () => new URLSearchParams(nav.params),
}));

const groceries: Category = { id: "c1", slug: "organic-groceries", name: "Organic Groceries", short_description: "", image: { src: "/images/studio/categories/organic-groceries-studio.jpg", alt: "" } };
const oil: Category = { ...groceries, id: "c2", slug: "oil", name: "Oil" };
const aisle = (over: Partial<Subcategory>): Subcategory => ({ id: "a1", slug: "rice", name: "Rice", name_ta: "அரிசி", category_slug: "organic-groceries", product_count: 2, ...over });
const product = (over: Partial<Product>): Product => ({
  id: "p1", slug: "ponni", name: "Ponni Rice", description: "", category_id: "c1", vendor_id: "v1", images: [], unit: "1 kg", price: 6000, stock_status: "in_stock",
  subcategory: { slug: "rice", name: "Rice" }, ...over,
});

const data = vi.hoisted(() => ({ subcategories: [] as unknown[], products: [] as unknown[], categories: [] as unknown[], boxes: [] as unknown[], site: null as unknown }));
vi.mock("@/services/subcategories", () => ({ getSubcategories: async () => data.subcategories }));
vi.mock("@/services/site-content", () => ({ getSitePage: async () => null, getSiteContent: async () => data.site, paragraphs: () => [] }));
vi.mock("@/services/catalog", () => ({
  getCategories: async () => data.categories, getVendors: async () => [{ id: "v1", name: "Mithren" }], getProducts: async () => data.products,
  getCatalog: async () => data.products,
  getProductsByCategory: async (slug: string) => (data.products as { category_id: string }[]).filter((p) => p.category_id === (data.categories as { id: string; slug: string }[]).find((c) => c.slug === slug)?.id), getBundles: async () => [], getComboBoxes: async () => data.boxes,
}));

// The API answers a search with the products of the category asked for.
vi.mock("@/services/catalog-search", async (original) => ({
  ...(await original<typeof import("@/services/catalog-search")>()),
  catalogSearch: { search: async (criteria: { categories: string[] }) => (data.products as Product[]).filter((p) => (data.categories as Category[]).find((c) => c.slug === criteria.categories[0])?.id === p.category_id) },
}));

beforeEach(() => {
  data.subcategories = [aisle({}), aisle({ id: "a2", slug: "salt", name: "Salt", name_ta: undefined, product_count: 0 })];
  data.products = [product({}), product({ id: "p2", slug: "salt", name: "Rock Salt", subcategory: { slug: "salt", name: "Salt" } })];
  data.categories = [groceries, oil];
  data.boxes = [];
  data.site = null;
});

/** The page's content for a query string (the async component inside its Suspense boundary). */
async function openProducts(query: string) {
  nav.params = query;
  const { default: Page } = await import("@/app/products/page");
  const boundary = Page({ params: Promise.resolve({}), searchParams: Promise.resolve(Object.fromEntries(new URLSearchParams(query))) }) as React.ReactElement<{ children: React.ReactElement }>;
  const content = boundary.props.children as React.ReactElement<object, (props: object) => Promise<React.ReactElement>>;
  render(<AppProviders>{await content.type(content.props)}</AppProviders>);
}

describe("subcategories", () => {
  const list = () => screen.queryByRole("list", { name: "Subcategories" });

  it.each(["", "category=organic-groceries", "category=organic-groceries&subcategory=hidden", "category=cosmetics"])("open first for “%s”, never the whole product list", async (query) => {
    await openProducts(query);
    const links = within(list()!).getAllByRole("link");
    expect(links.map((a) => a.getAttribute("href"))).toEqual(["/products?category=organic-groceries&subcategory=rice", "/products?category=organic-groceries&subcategory=salt"]);
    expect(links[0]).toHaveTextContent("அரிசி");
    expect(links[0]).toHaveTextContent("2 products");
    expect(links[1]).toHaveTextContent("Coming soon");
    expect(screen.queryByText("Ponni Rice")).toBeNull();
  });

  it("Organic Groceries also lists its products that are in no subcategory", async () => {
    data.products = [...data.products, product({ id: "p3", slug: "ghee", name: "Loose Ghee", subcategory: undefined })];
    await openProducts("category=organic-groceries");
    expect(screen.getByRole("heading", { level: 1, name: "Organic Groceries" })).toBeInTheDocument();
    expect(screen.getByText("Loose Ghee")).toBeInTheDocument();
    expect(screen.queryByText("Ponni Rice")).toBeNull();
  });

  it("a subcategory, a search or a category without subcategories shows products", async () => {
    await openProducts("category=organic-groceries&subcategory=rice");
    expect(screen.getByRole("heading", { level: 1, name: "Rice" })).toBeInTheDocument();
    expect(list()).toBeNull();
    expect(within(screen.getByRole("navigation", { name: "Breadcrumb" })).getByRole("link", { name: "Organic Groceries" })).toHaveAttribute("href", "/products?category=organic-groceries");
    const all = data.subcategories as Subcategory[];
    expect(openingAisles({ ...emptyCriteria, query: "dal" }, all)).toEqual([]);
    expect(openingAisles({ ...emptyCriteria, categories: ["oil"] }, all)).toEqual([]);
    expect(openingAisles({ ...emptyCriteria, categories: ["organic-groceries", "oil"] }, all)).toEqual([]);
  });

  it("a category with nothing in it says so", async () => {
    await openProducts("category=oil");
    expect(screen.getByRole("heading", { level: 1, name: "Oil" })).toBeInTheDocument();
    expect(await screen.findByRole("heading", { name: "Nothing on this shelf yet" })).toBeInTheDocument();
  });

  it("without any subcategories the shop is the product list, and an empty store says so", async () => {
    data.subcategories = [];
    await openProducts("");
    expect(screen.getByRole("heading", { level: 1, name: "Shop the marketplace" })).toBeInTheDocument();
    expect(screen.getByText("Ponni Rice")).toBeInTheDocument();
    cleanup();
    data.products = [];
    await openProducts("");
    expect(screen.getByRole("heading", { name: "Nothing on this shelf yet" })).toBeInTheDocument();
  });

  it("the subcategory filter survives the URL and reaches the API", () => {
    const criteria = parseCriteria(new URLSearchParams(aisleHref(aisle({})).split("?")[1]));
    expect(criteriaToSearch(criteria)).toBe("?category=organic-groceries&subcategory=rice");
    expect(searchQuery(criteria)).toMatchObject({ category: "organic-groceries", subcategory: "rice" });
    expect(applyCriteria(data.products as Product[], criteria, { categories: [groceries], vendorNames: {} }).map((p) => p.id)).toEqual(["p1"]);
  });
});

describe("homepage", () => {
  it("shows the categories from the API as text-only cards while none has a picture, without subcategories or seller-made names", async () => {
    data.categories = [groceries, oil, { ...oil, id: "c3", slug: "herbal-tea", name: "Herbal Tea", seller_made: true }];
    render(<AppProviders>{await HomeContent()}</AppProviders>);
    const row = screen.getByRole("list", { name: "Categories" });
    expect(within(row).getAllByRole("link").map((a) => a.getAttribute("href"))).toEqual(["/products?category=organic-groceries", "/products?category=oil"]);
    expect(row.querySelector("img, svg:not(.lucide-arrow-right)")).toBeNull();
    expect(screen.queryByText("Rice")).toBeNull();
    expect(screen.queryByText(/wardrobe/i)).toBeNull();
  });

  it("without combo boxes in the catalogue it says so, and shows no made-up packs or prices", async () => {
    render(<AppProviders>{await HomeContent()}</AppProviders>);
    const section = document.getElementById("combo-offers")!;
    expect(within(section).getByText(/No combo packs are on sale yet/)).toBeInTheDocument();
    expect(section).not.toHaveTextContent("₹");
    expect(within(section).queryByRole("button")).toBeNull();
  });
});

describe("category and subcategory pictures", () => {
  const upload = "https://res.cloudinary.com/demo/image/upload/rice.jpg";

  it("come from the Super Admin only: anything built into the site is ignored", () => {
    const asset = (src: string) => ({ src, alt: "" });
    expect(categoryPicture(undefined)).toBeNull();
    for (const src of ["/images/subcategories/rice.webp", "/images/studio/categories/oil.jpg", "javascript:alert(1)", " "]) expect(categoryPicture(asset(src))).toBeNull();
    expect(categoryPicture(asset(upload))).toEqual({ src: upload, optimise: true });
    expect(categoryPicture(asset("/static/uploads/categories/cat_1.png"), "http://localhost:8010/api/v1")).toEqual({ src: "http://localhost:8010/static/uploads/categories/cat_1.png", optimise: false });
  });

  it("show on the card, and a card without one, or whose picture fails, has its name alone", async () => {
    data.subcategories = [aisle({ image: { src: upload, alt: "Rice" } }), aisle({ id: "a2", slug: "salt", name: "Salt" })];
    data.categories = [{ ...oil, image: { src: "https://cdn.example.com/oil.jpg", alt: "Oil" } }, groceries];
    await openProducts("");
    const [rice, salt] = within(screen.getByRole("list", { name: "Subcategories" })).getAllByRole("link");
    expect(rice!.querySelector("img")!.getAttribute("src")).toContain("res.cloudinary.com");
    expect(salt!.querySelector("img")).toBeNull();
    expect(document.querySelectorAll('main a[href="/products?category=oil"] img, a[href="/products?category=oil"] img').length).toBeGreaterThan(0);
    fireEvent.error(rice!.querySelector("img")!);
    expect(rice!.querySelector("img")).toBeNull();
    expect(rice).toHaveTextContent("Rice");
  });
});

describe("combo offers", () => {
  const box = (over: Partial<Product>) => product({ id: "b1", slug: "box", name: "Pantry Box", bundle_contents: ["Ponni Rice, 1 kg"], bundle_items: [{ product_id: "p1", quantity: 1 }], ...over });
  const offer = { headline: "Special Offer", area: "Coimbatore district", note: "Today Only" };
  const section = async () => {
    render(<AppProviders>{await HomeContent()}</AppProviders>);
    return document.getElementById("combo-offers")!;
  };

  it("are groceries only: a box of another category, or with one other item in it, is left out", async () => {
    data.products = [...data.products, product({ id: "p9", name: "Mango", category_id: "c2" })];
    data.boxes = [
      box({}),
      box({ id: "b2", name: "Fruit Box", category_id: "c2", bundle_items: [{ product_id: "p9", quantity: 1 }] }),
      box({ id: "b3", name: "Mixed Box", bundle_items: [{ product_id: "p1", quantity: 1 }, { product_id: "p9", quantity: 1 }] }),
    ];
    const combos = await section();
    expect(combos).toHaveTextContent("Pantry Box");
    expect(combos).not.toHaveTextContent(/Fruit Box|Mixed Box/);
  });

  it("carry the special offer for a district while it runs, and never without boxes", async () => {
    data.site = { announcements: [], combo_offer: offer };
    expect(await section()).not.toHaveTextContent("Special Offer");
    cleanup();
    data.boxes = [box({})];
    expect(await section()).toHaveTextContent("Special Offer: Available for Coimbatore district — Today Only");
    cleanup();
    data.site = { announcements: [], combo_offer: { ...offer, area: "Chennai city", note: null } };
    const elsewhere = await section();
    expect(elsewhere).toHaveTextContent("Special Offer: Available for Chennai city");
    expect(elsewhere).not.toHaveTextContent("Today Only");
    cleanup();
    data.site = { announcements: [], combo_offer: null };
    expect(await section()).not.toHaveTextContent("Special Offer");
  });
});

describe("about page", () => {
  it("tells the story and shows 18 projects, marked as samples until confirmed", async () => {
    const { default: Page } = await import("@/app/about/page");
    const content = (Page() as React.ReactElement<{ children: React.ReactElement<object, () => Promise<React.ReactElement>> }>).props.children;
    render(await content.type());
    expect(within(screen.getByRole("list", { name: "Completed projects" })).getAllByRole("listitem")).toHaveLength(18);
    expect(new Set(completedProjects.map((p) => p.name)).size).toBe(18);
    expect(screen.getByText("Project details are being confirmed")).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/Explore Marketplace|Grow with us|Ready to start shopping|what you can shop|\bROI\b|returns? of|\d+\s?%/i);
    expect(document.querySelector('a[href="/products"], a[href="/investors"], a[href="/agent-benefits"]')).toBeNull();
  });
});
