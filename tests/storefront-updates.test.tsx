import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { OrdersList } from "@/components/account/OrdersList";
import { VideoCard } from "@/components/home/VideoCard";
import { AccountMenu } from "@/components/layout/AccountMenu";
import { Marketplace } from "@/components/marketplace/Marketplace";
import { AddToCartButton } from "@/components/products/AddToCartButton";
import { PurchasePanel } from "@/components/products/PurchasePanel";
import { designTokens } from "@/config/design-tokens";
import { safeExternalUrl, safeMediaUrl, type HomeVideo } from "@/config/external-links";
import { AppProviders } from "@/context/AppProviders";
import { unavailableAuthService } from "@/services/auth/unavailable";
import { categories } from "./fixtures/catalog/categories";
import { products } from "./fixtures/catalog/products";
import { vendors } from "./fixtures/catalog/vendors";
import { MAX_QUANTITY_PER_ITEM } from "@/lib/cart";

const push = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, replace: push, back: vi.fn(), prefetch: vi.fn() }),
  usePathname: () => "/products",
  useSearchParams: () => new URLSearchParams(),
}));

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  push.mockClear();
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

const product = products.find((p) => p.stock_status !== "out_of_stock")!;
const vendorNames = Object.fromEntries(vendors.map((v) => [v.id, v.name]));

describe("external link configuration", () => {
  it("accepts only https URLs (http for localhost) and same-site media paths", () => {
    expect(safeExternalUrl("https://investors.example.com/login")).toBe("https://investors.example.com/login");
    expect(safeExternalUrl("http://localhost:3001")).toBe("http://localhost:3001/");
    expect(safeExternalUrl("http://investors.example.com")).toBeNull();
    expect(safeExternalUrl("javascript:alert(1)")).toBeNull();
    expect(safeExternalUrl("//evil.example")).toBeNull();
    expect(safeExternalUrl("")).toBeNull();
    expect(safeExternalUrl(undefined)).toBeNull();
    expect(safeMediaUrl("/videos/intro.mp4")).toBe("/videos/intro.mp4");
    expect(safeMediaUrl("//evil.example/x.mp4")).toBeNull();
    expect(safeMediaUrl("data:video/mp4;base64,AAAA")).toBeNull();
  });
});

describe("Investor Opportunities page", () => {
  const openPage = async () => {
    vi.resetModules();
    const { default: Page } = await import("@/app/investors/page");
    render(await Page());
  };

  it("introduces the six domains, without a coming-soon badge or a shop button", async () => {
    await openPage();
    expect(screen.getByRole("heading", { level: 1, name: "Investor Opportunities" })).toBeInTheDocument();
    expect(screen.queryByText("Coming soon")).toBeNull();
    expect(screen.queryByRole("link", { name: /Shop fresh produce/ })).toBeNull();
    for (const name of ["Crop Production", "Dairy Farming", "Fish Farming", "Poultry Farming", "Biogas & Composting", "Agroforestry"]) {
      expect(screen.getByRole("heading", { name })).toBeInTheDocument();
    }
    expect(document.body.textContent).not.toMatch(/Agri Forestry/);
  });

  it("opens each domain in a dialog with its details, 4–6 locations and an Explore more link", async () => {
    await openPage();
    const triggers = screen.getAllByRole("button", { name: /Crop Production|Dairy Farming|Fish Farming|Poultry Farming|Biogas & Composting|Agroforestry/ });
    expect(triggers).toHaveLength(6);
    for (const trigger of triggers) {
      await act(async () => fireEvent.click(trigger));
      const dialog = screen.getByRole("dialog");
      const places = [...dialog.querySelectorAll('[aria-label="Active and pilot locations"] li')].map((li) => li.textContent);
      expect(places.length).toBeGreaterThanOrEqual(4);
      expect(places.length).toBeLessThanOrEqual(6);
      expect(places).toEqual(expect.arrayContaining(["Salem", "Coimbatore", "Kodaikanal"]));
      const explore = within(dialog).getByRole("link", { name: /Explore more/ });
      expect(explore).toHaveAttribute("href", "https://investor.mithrenagro.com");
      expect(explore).toHaveAttribute("target", "_blank");
      expect(explore).toHaveAttribute("rel", "noopener noreferrer");
      await act(async () => fireEvent.keyDown(dialog, { key: "Escape" }));
    }
  });

  it("links to the Investor Portal below the domains, and offers no amounts or way to invest here", async () => {
    await openPage();
    const portal = screen.getByRole("link", { name: /Visit the Investor Portal/ });
    expect(portal).toHaveAttribute("href", "https://investor.mithrenagro.com");
    expect(portal).toHaveAttribute("rel", "noopener noreferrer");
    const text = document.querySelector("main")!.textContent!;
    expect(text).not.toMatch(/₹|contribution|choose a plan|\d+(\.\d+)?\s*%|guaranteed/i);
    expect(document.querySelector("form, input")).toBeNull();
    expect(screen.getByRole("heading", { name: "What you gain as an investor" })).toBeInTheDocument();
    expect(document.querySelector('main a[href="/about"]')).toBeNull();
  });

  it("sends the old plan and project URLs to the Investor Opportunities page", async () => {
    const { default: config } = await import("../next.config");
    await expect(config.redirects!()).resolves.toContainEqual({ source: "/investors/:path+", destination: "/investors", permanent: false });
  });

  it("sends /search (with its category or query) to the marketplace", async () => {
    const { default: config } = await import("../next.config");
    // Next.js passes the query string on, so /search?category=fruits opens /products?category=fruits.
    await expect(config.redirects!()).resolves.toContainEqual({ source: "/search", destination: "/products", permanent: false });
  });

  it("sends customer.mithrenagro.com to the same page on www, permanently and before any other redirect", async () => {
    const { default: config } = await import("../next.config");
    const [first, ...others] = await config.redirects!();
    expect(first).toEqual({
      source: "/:path((?!_next/).*)",
      has: [{ type: "host", value: "customer.mithrenagro.com" }],
      destination: "https://www.mithrenagro.com/:path",
      permanent: true,
    });
    expect(others.some((rule) => rule.has)).toBe(false);
  });

  it("never links to the old investor frontend build", () => {
    const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e): string[] => (e.isDirectory() ? files(join(dir, e.name)) : [join(dir, e.name)]));
    const hits = files("src").filter((f) => /investor-frontend/.test(readFileSync(f, "latin1")));
    expect(hits).toEqual([]);
  });
});

describe("opportunity pages", () => {
  it("Seller Opportunities says seller, never agent, with one Seller Portal button and no benefits or terms sections", async () => {
    const { default: Page } = await import("@/app/seller-opportunities/page");
    render(<Page />);
    const portal = screen.getAllByRole("link", { name: /Go to Seller Portal/ });
    expect(portal.map((a) => a.getAttribute("href"))).toEqual(["https://seller.mithrenagro.com"]);
    expect(portal[0]).toHaveAttribute("rel", "noopener noreferrer");
    expect(document.body.textContent).not.toMatch(/\bagents?\b/i);
    expect(screen.queryByRole("heading", { name: /benefits|responsibilities|terms/i })).toBeNull();
    // The hero's second button leads to a section that exists.
    expect(document.querySelector(screen.getByRole("link", { name: "See how it works" }).getAttribute("href")!)).not.toBeNull();
    expect(screen.queryByRole("button", { name: /Apply as/ })).toBeNull();
    expect(screen.queryByRole("link", { name: /Delivery Portal/ })).toBeNull();
    expect(screen.getByRole("link", { name: "See Delivery Opportunities" })).toHaveAttribute("href", "/delivery-opportunities");
  });

  it("Delivery Opportunities says delivery partner, with the portal and apply buttons once each", async () => {
    vi.resetModules();
    const { default: Page } = await import("@/app/delivery-opportunities/page");
    render(<Page />);
    expect(screen.getByRole("heading", { level: 2, name: "Delivery Partner" })).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /Go to Delivery Portal/ }).map((a) => a.getAttribute("href"))).toEqual(["https://delivery.mithrenagro.com"]);
    const apply = screen.getAllByRole("button", { name: /Apply as a Delivery Partner/ });
    expect(apply).toHaveLength(1);
    expect(apply[0]).toBeEnabled();
    expect(document.body.textContent).not.toMatch(/\bagents?\b/i);
    expect(screen.queryByRole("link", { name: /Seller Portal/ })).toBeNull();
    expect(document.body.textContent).not.toMatch(/guaranteed (income|earnings|salary)|fixed salary|mithrenagro@gmail\.com|mailto:/i);
  });

  it("no page says delivery agent or seller agent", () => {
    const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e): string[] => (e.isDirectory() ? files(join(dir, e.name)) : [join(dir, e.name)]));
    expect(files("src").filter((f) => /(delivery|seller) agent/i.test(readFileSync(f, "latin1")))).toEqual([]);
  });

  it("the old combined address leads to the seller page", async () => {
    const { default: config } = await import("../next.config");
    await expect(config.redirects!()).resolves.toContainEqual({ source: "/opportunities", destination: "/seller-opportunities", permanent: false });
  });
});

describe("Agent Benefits page", () => {
  it("is only for agents who introduce investors, with an application form and no promised earnings", async () => {
    const { default: Page } = await import("@/app/agent-benefits/page");
    render(<Page />);
    expect(screen.queryByRole("link", { name: /Go to Agent Portal/ })).toBeNull();
    const target = screen.getByRole("link", { name: /Apply to become an Agent/ }).getAttribute("href")!;
    expect(within(document.querySelector<HTMLElement>(target)!).getByRole("form", { name: "Agent application" })).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/seller|deliver|\bROI\b|\d+\s?%|₹|fixed (income|salary)|mithrenagro@gmail\.com/i);
    expect(document.body.textContent).toMatch(/No return is guaranteed/);
  });
});

describe("video cards", () => {
  const base: HomeVideo = { id: "t", title: "From Farm to Your Home", description: "d", src: null, poster: { src: "/images/home/hero-produce.jpg", alt: "Basket" } };

  it("says coming soon and offers no play button without a source", () => {
    render(<VideoCard video={base} />);
    expect(screen.getByText("Video coming soon")).toBeInTheDocument();
    expect(screen.queryByRole("button")).toBeNull();
    expect(document.querySelector("video")).toBeNull();
  });

  it("plays only on request, never preloads, and reports a failed source", async () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
    render(<VideoCard video={{ ...base, src: "/videos/intro.mp4" }} />);
    const video = document.querySelector("video")!;
    expect(video).toHaveAttribute("preload", "none");
    expect(video.autoplay).toBe(false);
    expect(play).not.toHaveBeenCalled();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Play video: From Farm to Your Home" })));
    expect(play).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Loading video…")).toBeInTheDocument();
    act(() => fireEvent.playing(video));
    expect(video).toHaveAttribute("controls");
    act(() => fireEvent.error(video));
    expect(screen.getByRole("alert")).toHaveTextContent("This video couldn’t be loaded");
    play.mockRestore();
  });
});

describe("add to cart feedback", () => {
  it("shows one success toast per product after the item is in the cart, then dismisses it", () => {
    vi.useFakeTimers();
    render(<AppProviders><AddToCartButton productId={product.id} productName={product.name} stockStatus={product.stock_status} /></AppProviders>);
    const button = screen.getByRole("button", { name: /Add to cart/ });
    act(() => fireEvent.click(button));
    act(() => fireEvent.click(button));
    const toasts = screen.getAllByText("Added to cart successfully!");
    expect(toasts).toHaveLength(1);
    expect(toasts[0]!.closest("[role=status]")).toHaveTextContent(`${product.name} is now in your cart.`);
    expect(JSON.parse(localStorage.getItem("mithren.cart")!)).toEqual([{ product_id: product.id, quantity: 2 }]);
    act(() => vi.advanceTimersByTime(4000));
    expect(screen.queryByText("Added to cart successfully!")).toBeNull();
  });

  it("shows an error toast, not a success, when the cart refuses the item", () => {
    localStorage.setItem("mithren.cart", JSON.stringify([{ product_id: product.id, quantity: MAX_QUANTITY_PER_ITEM }]));
    render(<AppProviders><AddToCartButton productId={product.id} productName={product.name} stockStatus={product.stock_status} /></AppProviders>);
    act(() => fireEvent.click(screen.getByRole("button", { name: /Add to cart/ })));
    expect(screen.getByRole("alert")).toHaveTextContent("Couldn’t add to cart");
    expect(screen.queryByText("Added to cart successfully!")).toBeNull();
  });
});

describe("Buy now", () => {
  it("uses the logo-gold variant and stays a separate action from Add to cart", () => {
    render(<AppProviders><PurchasePanel product={product} /></AppProviders>);
    const buy = screen.getByRole("button", { name: "Buy now" });
    expect(buy).toHaveAttribute("data-variant", "buy");
    expect(buy.className).toContain("bg-gold");
    expect(buy.className).toContain("text-foreground");
    act(() => fireEvent.click(buy));
    expect(push).toHaveBeenCalledWith("/checkout/address");
    expect(localStorage.getItem("mithren.cart")).toBeNull(); // the cart is untouched
  });

  it("logo gold keeps strong contrast with its dark text", () => {
    const luminance = (hex: string) => {
      const [r = 0, g = 0, b = 0] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const contrast = (a: string, b: string) => {
      const [hi = 0, lo = 0] = [luminance(a), luminance(b)].sort((x, y) => y - x);
      return (hi + 0.05) / (lo + 0.05);
    };
    for (const fill of [designTokens.colors.gold, designTokens.colors.goldHover, designTokens.colors.goldActive]) {
      expect(contrast(fill, designTokens.colors.textPrimary)).toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe("forms and account menu", () => {
  it("signed-out account menu lists no orders (orders live in the account) and keeps wishlist and help", () => {
    render(<AppProviders><AccountMenu /></AppProviders>);
    act(() => fireEvent.click(screen.getByRole("button", { name: "Account: sign in" })));
    expect(screen.queryByText(/Latest orders|No orders yet/)).toBeNull();
    expect(screen.getByRole("link", { name: "Wishlist" })).toHaveAttribute("href", "/wishlist");
    expect(screen.getByRole("link", { name: "Help" })).toHaveAttribute("href", "/support");
  });
});

describe("order history states", () => {
  it("shows a skeleton while the account's orders load", async () => {
    const signedIn = { ...unavailableAuthService, mode: "backend" as const, getSession: async () => ({ source: "backend" as const, customer: { id: "c1", full_name: "Asha", email: null, phone: null } }) };
    const pending = { list: () => new Promise<never>(() => {}), get: vi.fn(), place: vi.fn(), cancel: vi.fn() };
    render(<AppProviders authService={signedIn} ordersService={pending}><OrdersList /></AppProviders>);
    expect(await screen.findByRole("status", { name: "Loading your orders" })).toBeInTheDocument();
    expect(screen.queryByText("No orders yet")).toBeNull();
  });

  it("shows the empty state when there are no orders", () => {
    render(<AppProviders><OrdersList /></AppProviders>);
    expect(screen.getByRole("heading", { name: "No orders yet" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Start shopping" })).toHaveAttribute("href", "/products");
  });
});

describe("shop toolbar", () => {
  it("offers category and sort dropdowns with labels, and the results summary", () => {
    render(<AppProviders><Marketplace products={products} categories={categories} vendorNames={vendorNames} /></AppProviders>);
    expect(screen.getByRole("combobox", { name: "Category" })).toHaveTextContent("All categories");
    expect(screen.getByRole("combobox", { name: "Sort products" })).toHaveTextContent("Relevance");
    expect(screen.getByRole("button", { name: /Filter/ })).toBeInTheDocument();
    expect(screen.getByText(/Showing/).textContent).toBe(`Showing ${products.length} of ${products.length} products`);
    expect(screen.queryByRole("status", { name: "Updating products" })).toBeNull(); // nothing pending, no skeleton
  });
});

describe("hidden scrollbar", () => {
  it("hides the page scrollbar without disabling scrolling", () => {
    const css = readFileSync(join(process.cwd(), "src/app/globals.css"), "utf8");
    expect(css).toMatch(/html \{[^}]*scrollbar-width: none;/);
    expect(css).toMatch(/html::-webkit-scrollbar \{\s*display: none;/);
    expect(css).not.toMatch(/(html|body) \{[^}]*overflow(-y)?: hidden/);
  });
});
