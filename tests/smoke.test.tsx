import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { HomeContent as Home } from "@/components/home/HomeContent";
import { AppProviders } from "@/context/AppProviders";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn(), prefetch: vi.fn() }),
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams(),
}));

// The homepage reads the catalogue from the backend; here the API's answers are the test fixtures.
vi.mock("@/services/catalog", async () => {
  const { products } = await import("./fixtures/catalog/products");
  const { categories } = await import("./fixtures/catalog/categories");
  const { bundles, comboBoxes } = await import("./fixtures/catalog/bundles");
  const { vendors } = await import("./fixtures/catalog/vendors");
  return {
    getCategories: async () => categories,
    getVendors: async () => vendors,
    getProducts: async () => products,
    getBundles: async () => bundles,
    getComboBoxes: async () => comboBoxes,
  };
});

describe("homepage", () => {
  it("renders one h1 and the sections in the required order, without the removed ones", async () => {
    render(<AppProviders>{await Home()}</AppProviders>);

    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    // Top-level sections, in page order, by the id of the heading that labels them.
    const order = ["hero-title", "about-title", "videos-title", "home-search", "categories-title", "combo-offers-title"];
    const sections = [...document.querySelectorAll("main > section")].map((section) => section.getAttribute("aria-labelledby") ?? section.id);
    expect(sections).toEqual(order);
    for (const removed of ["Fresh picks", "Pantry staples, sold by the pack", "Supplies for gardens and fields", "Everyday ethnic wear and easy dresses"]) {
      expect(screen.queryByRole("heading", { name: removed })).toBeNull();
    }
    expect(screen.queryByRole("region", { name: "Featured collections" })).toBeNull();
    expect(screen.queryByRole("heading", { name: "Seasonal picks" })).toBeNull();
    expect(screen.queryByRole("navigation", { name: "Product categories" })).toBeNull();
  });

  it("hero slides through its photos by itself, with Investor Opportunities and Agent Benefits and no controls", async () => {
    render(<AppProviders>{await Home()}</AppProviders>);
    const hero = document.querySelector<HTMLElement>('section[aria-labelledby="hero-title"]')!;
    expect(hero.querySelector("#hero-title")).toHaveTextContent("From Farm Fresh to Future Ready");
    expect(hero.querySelectorAll("[aria-hidden] img")).toHaveLength(3);
    // Only the photo on show is announced.
    expect(within(hero).getAllByRole("img")).toHaveLength(1);
    expect(hero.querySelector("img")!.getAttribute("src")).toContain("hero-slide-irrigation");
    expect(within(hero).getByRole("link", { name: /Investor Opportunities/ })).toHaveAttribute("href", "/investors");
    expect(within(hero).getByRole("link", { name: /Agent Benefits/ })).toHaveAttribute("href", "/agent-benefits");
    expect(hero.querySelector('[aria-roledescription="carousel"], [aria-roledescription="slide"]')).toBeNull();
    expect(within(hero).queryByRole("button", { name: /slide/i })).toBeNull();
    expect(within(hero).queryByText("Meet Our Farmers")).toBeNull();
    // The benefits strip along the bottom has no liquid glass.
    expect(hero.querySelector("ul")!.className).not.toMatch(/glass/);
  });

  it("About Mithren Agro shows three highlights and Learn More", async () => {
    render(<AppProviders>{await Home()}</AppProviders>);
    const about = document.querySelector<HTMLElement>('section[aria-labelledby="about-title"]')!;
    expect(within(about).getByRole("heading", { name: "About Mithren Agro" })).toBeInTheDocument();
    expect(within(about).getAllByRole("listitem").map((li) => li.textContent)).toEqual(["Farm FreshProduce", "One PlaceExplore Products", "Grow TogetherJoin Our Community"]);
    expect(within(about).getByRole("link", { name: /Learn More/ })).toHaveAttribute("href", "/about");
    expect(about.textContent).not.toMatch(/[0-9]/); // highlights, not invented statistics
  });

  it("shows two video cards right after About, with no source configured", async () => {
    render(<AppProviders>{await Home()}</AppProviders>);
    const videos = screen.getByRole("region", { name: "Videos about Mithren Agro" });
    expect(within(videos).getAllByRole("article")).toHaveLength(2);
    expect(within(videos).getAllByText("Video coming soon")).toHaveLength(2);
    expect(within(videos).queryByRole("button", { name: /Play video/ })).toBeNull();
    const sections = [...document.querySelectorAll("main > section")];
    const about = document.querySelector('section[aria-labelledby="about-title"]');
    expect(sections[sections.indexOf(about!) + 1]).toBe(videos);
  });

  it("shows each combo box once, its list linking to its details page", async () => {
    render(<AppProviders>{await Home()}</AppProviders>);
    const all = screen.getAllByRole("button", { name: /^View all \d+ products/ }).map((open) => {
      fireEvent.click(open);
      const href = screen.getByRole("link", { name: "Combo details" }).getAttribute("href");
      fireEvent.click(screen.getByRole("button", { name: "Close" }));
      return href;
    });
    expect(all).toHaveLength(3);
    for (const href of all) expect(href).toMatch(/^\/products\/.+/);
    expect(new Set(all).size).toBe(all.length);
  });

  it("shows exactly the nine categories, in order, each linking to its own filtered listing", async () => {
    render(<AppProviders>{await Home()}</AppProviders>);
    const links = within(screen.getByRole("list", { name: "Categories" })).getAllByRole("link");
    expect(links.map((a) => a.textContent?.split(",")[0]?.trim())).toEqual([
      "Spinach", "Vegetables", "Fruits", "Groceries", "Oil", "Cosmetics", "Fancy Items", "Women Apparels", "Fertilizers",
    ]);
    expect(links.map((a) => a.getAttribute("href"))).toEqual(
      ["spinach", "vegetables", "fruits", "groceries", "oil", "cosmetics", "fancy-items", "womens-apparel", "fertilizers"].map((s) => `/products?category=${s}`),
    );
  });

  it("moves the categories right to left in a seamless loop; every card, copies too, links to its filter", async () => {
    render(<AppProviders>{await Home()}</AppProviders>);
    const row = document.getElementById("categories-row")!;
    const track = row.querySelector(".animate-marquee")!;
    expect(track).not.toBeNull();
    expect(track.className).toContain("group-hover/marquee:[animation-play-state:paused]");
    expect(track.className).toContain("[--marquee-duration:60s]");
    expect(track.className).toContain("motion-reduce:animate-none");
    // Two identical halves: the first is the announced list, the second a hidden copy.
    const [list, copy] = [...track.children] as [Element, Element];
    expect(list).toHaveAttribute("aria-label", "Categories");
    expect(copy).toHaveAttribute("aria-hidden", "true");
    const cardsOf = (half: Element) =>
      [...half.querySelectorAll("li")].map((li) => [[...li.classList].filter((c) => c !== "motion-reduce:hidden").join(" "), li.querySelector("a")!.getAttribute("href")]);
    expect(cardsOf(copy)).toEqual(cardsOf(list)); // same cards, same widths: the loop can't jump
    // Each half ends with its own gap-sized padding, so the two halves are exactly the same width.
    for (const half of [list, copy]) expect(half).toHaveClass("flex", "shrink-0", "gap-3", "pr-3", "md:gap-4", "md:pr-4");
    // Screen readers and the keyboard meet each category once…
    const links = within(screen.getByRole("list", { name: "Categories" })).getAllByRole("link");
    const hrefs = links.map((a) => a.getAttribute("href"));
    expect(new Set(hrefs).size).toBe(hrefs.length);
    expect(hrefs).toHaveLength(9);
    expect(hrefs.every((href) => href?.startsWith("/products?category="))).toBe(true);
    // …while the copies stay ordinary, clickable links (not inert), just out of the tab order.
    const copies = [...copy.querySelectorAll("a")];
    expect(copies.map((a) => a.getAttribute("href"))).toEqual(hrefs);
    expect(copies.every((a) => a.getAttribute("tabindex") === "-1" && !a.closest("[inert]"))).toBe(true);
    expect(row.querySelector("[inert]")).toBeNull();
    expect(screen.queryByRole("button", { name: /pause|resume|play/i })).toBeNull();
  });

  it("repeats a short category list inside each half so the loop never shows a gap", async () => {
    const { CategoryGrid } = await import("@/components/home/CategoryGrid");
    const { categories } = await import("./fixtures/catalog/categories");
    const few = categories.slice(0, 3);
    render(<CategoryGrid categories={few} productCounts={{}} />);
    const [list, copy] = [...document.querySelector("#categories-row .animate-marquee")!.children] as [Element, Element];
    // 3 categories: 3 rounds (9 cards) per half, only the first round announced.
    expect(list.querySelectorAll("li")).toHaveLength(9);
    expect(copy.querySelectorAll("li")).toHaveLength(9);
    expect(within(screen.getByRole("list", { name: "Categories" })).getAllByRole("link")).toHaveLength(3);
    expect([...list.querySelectorAll("a")].slice(3).every((a) => a.getAttribute("tabindex") === "-1")).toBe(true);
  });

  it("puts the search directly above Shop by category, and the hero has no delivery card", async () => {
    render(<AppProviders>{await Home()}</AppProviders>);
    const search = document.getElementById("home-search")!;
    expect(search.nextElementSibling?.id).toBe("categories");
    expect(within(search).getByRole("searchbox", { name: "What are you looking for today?" })).toHaveAttribute("placeholder", "Search fruits, vegetables, organic products and more…");
    expect(within(search).getByRole("button", { name: "Search" })).toHaveAttribute("type", "submit");
    const hero = document.querySelector<HTMLElement>('section[aria-labelledby="hero-title"]')!;
    expect(within(hero).queryByText("Delivery by area")).toBeNull();
    expect(within(hero).queryByRole("search")).toBeNull();
  });

  it("has four opportunity cards in the hero, each a link to its page, and no other buttons there", async () => {
    render(<AppProviders>{await Home()}</AppProviders>);
    const hero = document.querySelector<HTMLElement>('section[aria-labelledby="hero-title"]')!;
    const cards = within(within(hero).getByRole("navigation", { name: "Opportunities" })).getAllByRole("link");
    expect(cards.map((a) => [a.querySelector("span > span")!.textContent, a.getAttribute("href")])).toEqual([
      ["Investor Opportunities", "/investors"], ["Agent Benefits", "/agent-benefits"],
      ["Seller Opportunities", "/seller-opportunities"], ["Delivery Opportunities", "/delivery-opportunities"],
    ]);
    expect(within(hero).getAllByRole("link")).toHaveLength(4);
    expect(within(hero).queryByRole("button")).toBeNull();
    expect(hero).not.toHaveTextContent(/Independent sellers|Clear pack sizes|Verified labels|Everything in one cart/);
  });

  it("shows COMBO OFFERS as the ₹1,000, ₹5,000 and ₹10,000 boxes only, in one section", async () => {
    render(<AppProviders>{await Home()}</AppProviders>);
    const offers = screen.getByRole("region", { name: "Combo Offers" });
    expect(within(offers).getByRole("heading", { level: 2 })).toHaveClass("uppercase");
    const cards = within(offers).getAllByRole("article");
    expect(cards).toHaveLength(3);
    expect(cards.slice(0, 3).map((card) => card.textContent?.match(/₹[0-9,]+/)?.[0])).toEqual(["₹1,000", "₹5,000", "₹10,000"]);
    for (const card of cards.slice(0, 3)) expect(within(card).getByRole("button", { name: /^View all \d+ products/ })).toBeInTheDocument();
    for (const card of cards) expect(within(card).getByRole("button", { name: /Add to cart/ })).toBeInTheDocument();
    expect(screen.queryByText("Smaller everyday packs")).toBeNull();
    // The separate "Combo boxes" section is gone.
    expect(screen.queryByRole("heading", { name: "Combo boxes" })).toBeNull();
    expect(document.getElementById("bundles")).toBeNull();
  });

  it("keeps investment content off the homepage, reachable through one hero card", async () => {
    render(<AppProviders>{await Home()}</AppProviders>);
    expect(screen.queryByRole("region", { name: "Investor Opportunities" })).toBeNull();
    expect(document.getElementById("investor-opportunities")).toBeNull();
    expect(document.querySelector("main")!.textContent).not.toMatch(/Contribution amounts|₹25,000|₹50,000|Explore Investment Opportunities/);
    const links = [...document.querySelectorAll("main a")].filter((a) => a.getAttribute("href")?.startsWith("/investors"));
    expect(links.map((a) => a.getAttribute("href"))).toEqual(["/investors"]);
  });
});
