import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { HomeContent } from "@/components/home/HomeContent";
import { completedProjects } from "@/config/completed-projects";
import { categoryPicture } from "@/lib/category-picture";
import { AppProviders } from "@/context/AppProviders";
import { aisleHref, currentCategories, isShopFront, openingAisles } from "@/lib/browse";
import { applyCriteria, criteriaToSearch, emptyCriteria, parseCriteria } from "@/lib/marketplace";
import { searchQuery } from "@/services/catalog-search";
import type { Category, Product, Subcategory } from "@/types/catalog";

const nav = vi.hoisted(() => ({ params: "" }));
const redirect = vi.hoisted(() => vi.fn((href: string) => { throw new Error(`redirect:${href}`); }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn(), prefetch: vi.fn() }),
  redirect,
  usePathname: () => "/products",
  useSearchParams: () => new URLSearchParams(nav.params),
}));

const groceries: Category = { id: "c1", slug: "groceries", name: "Groceries", short_description: "", image: { src: "/images/studio/categories/organic-groceries-studio.jpg", alt: "" } };
const oil: Category = { ...groceries, id: "c2", slug: "oil", name: "Oil" };
const aisle = (over: Partial<Subcategory>): Subcategory => ({ id: "a1", slug: "rice", name: "Rice", name_ta: "அரிசி", category_slug: "groceries", product_count: 2, ...over });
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

  const categoryList = () => screen.queryByRole("list", { name: "Categories" });
  const hrefs = (element: HTMLElement) => within(element).getAllByRole("link").map((a) => a.getAttribute("href"));

  it.each(["", "category=cosmetics"])("the shop opens with the main categories for “%s”: no subcategories, no products", async (query) => {
    data.categories = [groceries, oil, { ...oil, id: "c3", slug: "herbal-tea", name: "Herbal Tea", seller_made: true }];
    await openProducts(query);
    expect(screen.getByRole("heading", { level: 1, name: "Shop" })).toBeInTheDocument();
    expect(hrefs(categoryList()!)).toEqual(["/products?category=groceries", "/products?category=oil"]);
    expect(categoryList()).toHaveTextContent("2 products");
    expect(list()).toBeNull();
    expect(screen.queryByText("Ponni Rice")).toBeNull();
  });

  it.each(["category=groceries", "category=groceries&subcategory=hidden"])("a category shows only its own subcategories for “%s”", async (query) => {
    data.subcategories = [...data.subcategories, aisle({ id: "a3", slug: "sesame-oil", name: "Sesame Oil", category_slug: "oil" })];
    await openProducts(query);
    expect(screen.getByRole("heading", { level: 1, name: "Groceries" })).toBeInTheDocument();
    expect(hrefs(list()!)).toEqual(["/products?category=groceries&subcategory=rice", "/products?category=groceries&subcategory=salt"]);
    const [rice, salt] = within(list()!).getAllByRole("link");
    expect(rice).toHaveTextContent("அரிசி");
    expect(rice).toHaveTextContent("2 products");
    expect(salt).toHaveTextContent("Coming soon");
    expect(categoryList()).toBeNull();
    expect(screen.queryByText("Ponni Rice")).toBeNull();
  });

  it("products in no subcategory are behind a tile of their own, never in the list of subcategories", async () => {
    data.products = [...data.products, product({ id: "p3", slug: "ghee", name: "Loose Ghee", subcategory: undefined })];
    await openProducts("category=groceries");
    expect(within(list()!).getByRole("link", { name: /Other groceries/ })).toHaveAttribute("href", "/products?category=groceries&view=other");
    expect(screen.queryByText("Loose Ghee")).toBeNull();
    cleanup();
    await openProducts("category=groceries&view=other");
    expect(screen.getByRole("heading", { level: 1, name: "Other groceries" })).toBeInTheDocument();
    expect(screen.getByText("Loose Ghee")).toBeInTheDocument();
    expect(screen.queryByText("Ponni Rice")).toBeNull();
  });

  it("the earlier address of Groceries leads to today's, and keeps the rest of the link", async () => {
    await expect(openProducts("category=organic-groceries&subcategory=rice")).rejects.toThrow("redirect:/products?category=groceries&subcategory=rice");
    expect(currentCategories("oil,organic-groceries", ["oil", "groceries"])).toBe("oil,groceries");
    expect(currentCategories("groceries", ["oil", "groceries"])).toBeNull();
    // Until the backend is updated it still lists the old one.
    expect(currentCategories("groceries", ["organic-groceries"])).toBe("organic-groceries");
    expect(currentCategories("nothing", ["oil"])).toBeNull();
  });

  it("a subcategory, a search or a category without subcategories shows products", async () => {
    await openProducts("category=groceries&subcategory=rice");
    expect(screen.getByRole("heading", { level: 1, name: "Rice" })).toBeInTheDocument();
    expect(list()).toBeNull();
    expect(within(screen.getByRole("navigation", { name: "Breadcrumb" })).getAllByRole("link").map((a) => a.textContent)).toEqual(["Home", "Shop", "Groceries"]);
    const all = data.subcategories as Subcategory[];
    expect(openingAisles({ ...emptyCriteria, query: "dal" }, all)).toEqual([]);
    expect([isShopFront(emptyCriteria), isShopFront({ ...emptyCriteria, query: "dal" })]).toEqual([true, false]);
    expect(openingAisles(emptyCriteria, all)).toEqual([]);
    expect(openingAisles({ ...emptyCriteria, categories: ["oil"] }, all)).toEqual([]);
    expect(openingAisles({ ...emptyCriteria, categories: ["groceries", "oil"] }, all)).toEqual([]);
  });

  it("a subcategory never shows the whole catalogue while its products load", async () => {
    data.products = [...data.products, product({ id: "p9", name: "Mango", category_id: "c2" })];
    await openProducts("category=groceries&subcategory=rice");
    expect(screen.queryByText("Mango")).toBeNull();
    expect(screen.queryByText("Ponni Rice")).toBeNull();
    expect(screen.getByRole("status", { name: "Updating products" })).toBeInTheDocument();
    expect(await screen.findByText("Ponni Rice")).toBeInTheDocument();
    expect(screen.queryByText("Mango")).toBeNull();
  });

  it("a category with nothing in it says so", async () => {
    await openProducts("category=oil");
    expect(screen.getByRole("heading", { level: 1, name: "Oil" })).toBeInTheDocument();
    expect(await screen.findByRole("heading", { name: "Nothing on this shelf yet" })).toBeInTheDocument();
  });

  it("without any categories the shop is the product list, and an empty store says so", async () => {
    data.categories = [];
    data.products = [];
    await openProducts("");
    expect(screen.getByRole("heading", { level: 1, name: "Shop the marketplace" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Nothing on this shelf yet" })).toBeInTheDocument();
  });

  it("the subcategory filter survives the URL and reaches the API", () => {
    const criteria = parseCriteria(new URLSearchParams(aisleHref(aisle({})).split("?")[1]));
    expect(criteriaToSearch(criteria)).toBe("?category=groceries&subcategory=rice");
    expect(searchQuery(criteria)).toMatchObject({ category: "groceries", subcategory: "rice" });
    expect(applyCriteria(data.products as Product[], criteria, { categories: [groceries], vendorNames: {} }).map((p) => p.id)).toEqual(["p1"]);
  });
});

describe("homepage", () => {
  it("shows the categories from the API as text-only cards while none has a picture, without subcategories or seller-made names", async () => {
    data.categories = [groceries, oil, { ...oil, id: "c3", slug: "herbal-tea", name: "Herbal Tea", seller_made: true }];
    render(<AppProviders>{await HomeContent()}</AppProviders>);
    const row = screen.getByRole("list", { name: "Categories" });
    expect(within(row).getAllByRole("link").map((a) => a.getAttribute("href"))).toEqual(["/products?category=groceries", "/products?category=oil"]);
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
    await openProducts("category=groceries");
    const [rice, salt] = within(screen.getByRole("list", { name: "Subcategories" })).getAllByRole("link");
    expect(rice!.querySelector("img")!.getAttribute("src")).toContain("res.cloudinary.com");
    expect(salt!.querySelector("img")).toBeNull();
    fireEvent.error(rice!.querySelector("img")!);
    expect(rice!.querySelector("img")).toBeNull();
    expect(rice).toHaveTextContent("Rice");
    cleanup();
    await openProducts("");
    const [oilTile, groceriesTile] = within(screen.getByRole("list", { name: "Categories" })).getAllByRole("link");
    expect(oilTile!.querySelector("img")).not.toBeNull();
    expect(groceriesTile!.querySelector("img")).toBeNull();
  });
});

describe("combo offers", () => {
  const box = (over: Partial<Product>) => product({ id: "b1", slug: "box", name: "Pantry Box", bundle_contents: ["Ponni Rice, 1 kg"], bundle_items: [{ product_id: "p1", quantity: 1 }], ...over });
  const offer = { headline: "Special Offer", area: "Coimbatore district", note: "Today Only" };
  const section = async () => {
    render(<AppProviders>{await HomeContent()}</AppProviders>);
    return document.getElementById("combo-offers")!;
  };

  it("show vegetable, fruit and grocery boxes at the price the Super Admin set", async () => {
    data.boxes = [
      box({}),
      box({ id: "b2", name: "Fruit Box", category_id: "c2", price: 125000, discounted_price: 100000, bundle_items: [{ product_id: "p9", quantity: 1 }] }),
    ];
    const cards = within(await section()).getAllByRole("article");
    expect(cards.map((card) => card.textContent!.match(/₹[0-9,]+/)![0])).toEqual(["₹60", "₹1,000"]);
    expect(cards[1]).toHaveTextContent("Bought one by one ₹1,250");
    expect(cards[1]).toHaveTextContent("Save ₹250");
    expect(cards[0]!.querySelector("s")).toBeNull(); // nothing saved, nothing struck through
    expect(cards[1]!.querySelector("img")).toBeNull(); // no picture yet: words alone
  });

  it("list every product, with its amount, when a tile is touched, and add the whole box to the cart", async () => {
    data.products = [product({ id: "p1", name: "Rice, Ponni" })];
    data.boxes = [box({
      name: "Family Box",
      bundle_contents: ["Rice, Ponni, 2 × 1 kg", ...Array.from({ length: 7 }, (_, i) => `Item ${i + 1}, 100 g`)],
      bundle_items: Array.from({ length: 8 }, (_, i) => ({ product_id: `p${i + 1}`, quantity: i ? 1 : 2 })),
    })];
    const tile = within(await section()).getByRole("article", { name: "Family Box" });
    expect(within(tile).getAllByRole("listitem")).toHaveLength(5); // a few on the tile
    fireEvent.click(within(tile).getByRole("button", { name: /^View all 8 products/ }));
    const dialog = screen.getByRole("dialog", { name: "Family Box" });
    const rows = within(dialog).getAllByRole("listitem");
    expect(rows).toHaveLength(8);
    expect(rows[0]).toHaveTextContent("Rice, Ponni2 × 1 kg");
    expect(within(rows[0]!).getByRole("link", { name: "Rice, Ponni" })).toHaveAttribute("href", "/products/p1");
    fireEvent.click(within(dialog).getByRole("button", { name: /Add to cart/ }));
    expect(await screen.findByText("Family Box is now in your cart.")).toBeInTheDocument();
  });

  it("say where they are available at the bottom of the section, as saved in the Super Admin Portal", async () => {
    data.site = { announcements: [], combo_availability: { area: "Coimbatore", label: "today" } };
    expect(await section()).not.toHaveTextContent("Available for"); // nothing on sale
    cleanup();
    data.boxes = [box({})];
    const line = within(await section()).getByText(/^Available for/);
    expect(line).toHaveTextContent("Available for Coimbatore today");
    expect(document.querySelector("#combo-offers article")!.compareDocumentPosition(line) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    cleanup();
    data.site = { announcements: [], combo_availability: { area: "Tiruppur", label: null } };
    expect(within(await section()).getByText(/^Available for/)).toHaveTextContent(/^Available for Tiruppur$/);
    cleanup();
    data.site = { announcements: [], combo_availability: null };
    expect(await section()).not.toHaveTextContent("Available for");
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
