import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SiteFooter } from "@/components/layout/SiteFooter";

// Proofreading report C-01 to C-25: the customer-facing copy that must not come back.

vi.mock("@/services/site-content", () => ({ getSitePage: async () => null, getSiteContent: async () => null }));

const files = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e): string[] => (e.isDirectory() ? files(join(dir, e.name)) : [join(dir, e.name)]));
const source = files("src")
  .filter((f) => /\.(tsx?|ts)$/.test(f) && !f.includes("_investor-journey"))
  .map((f) => readFileSync(f, "utf8"))
  .join("\n");

const policy = async (path: string) => {
  const { default: Page } = await import(`@/app/${path}/page`);
  render(await Page());
  return document.querySelector("main")?.textContent ?? document.body.textContent ?? "";
};

describe("proofreading fixes", () => {
  it("has no preview, simulated or placeholder wording in customer copy (C-01, C-04, C-09, C-11, C-12, C-14, C-15, C-17)", () => {
    for (const phrase of [
      "In the current preview",
      "none is configured in the current preview",
      "no live location or delivery estimate yet",
      "Not in this preview",
      "tracking is simulated",
      "No delivery charges are configured in the current preview",
      "once the service is live",
      "no payments are taken, so no refunds arise",
      "Nothing is shown rather than out-of-date",
      "Not calculated in this preview",
      "will open here",
    ]) {
      expect(source, phrase).not.toContain(phrase);
    }
  });

  it("states one cancellation rule (C-02)", () => {
    expect(source).not.toMatch(/You can cancel (it|an order|this order) until a seller accepts it/);
    expect(source).toContain("You can ask to cancel an order until it is packed (status “Ready for Dispatch”)");
  });

  it("uses one closing heading on all five policies (C-21) and ends the status sequence at Delivered (C-07)", async () => {
    for (const path of ["privacy-policy", "terms-and-conditions", "cancellation-refund-policy", "return-policy", "shipping-policy"]) {
      vi.resetModules();
      document.body.innerHTML = "";
      await policy(path);
      expect(screen.getAllByRole("heading", { name: /Contact and grievance redressal$/ }).length, path).toBeGreaterThan(0);
    }
    vi.resetModules();
    document.body.innerHTML = "";
    const terms = await policy("terms-and-conditions");
    expect(terms).toContain("Order Placed → Order Confirmed → Preparing Order → Ready for Dispatch → Out for Delivery → Delivered.");
    expect(terms).toContain("An order that is cancelled shows the status “Cancelled”.");
    expect(terms).toContain("Orders are currently paid by Cash on Delivery");
    expect(terms).toContain("pack sizes and options (such as weight or size)");
  });

  it("explains Cash on Delivery refunds and lists Cancelled in the status table (C-04, C-07, C-24)", async () => {
    vi.resetModules();
    document.body.innerHTML = "";
    const text = await policy("cancellation-refund-policy");
    expect(text).toContain("bank transfer or UPI");
    expect(text).toContain("means the order has been packed and is waiting for pickup");
    expect(screen.getByRole("rowheader", { name: "Cancelled" })).toBeInTheDocument();
  });

  it("describes Google sign-in data and local storage in the Privacy Policy (C-10, C-23)", async () => {
    vi.resetModules();
    document.body.innerHTML = "";
    const text = await policy("privacy-policy");
    expect(text).toMatch(/if you sign in with Google, we receive your Google account ID and your verified email address/i);
    expect(text).toContain("Before you sign in, your cart, wishlist and delivery addresses are stored in your browser’s local storage on your device.");
  });

  it("links the footer to the Seller Portal and uses sentence-case labels (C-08, C-18, C-19, C-25)", () => {
    render(<SiteFooter categories={[]} />);
    expect(screen.getByRole("link", { name: /Sell on Mithren Agro/ })).toHaveAttribute("href", "https://seller.mithrenagro.com");
    for (const name of ["Contact us", "Help & support", "My orders", "Track order"]) expect(screen.getByRole("link", { name })).toBeInTheDocument();
    expect(screen.getByText(/A marketplace bringing fresh produce from farms to communities/)).toBeInTheDocument();
  });
});
