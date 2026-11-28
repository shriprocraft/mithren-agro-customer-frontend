import { render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AddressStep } from "@/components/checkout/AddressStep";
import { ReviewStep } from "@/components/checkout/ReviewStep";
import { AppProviders } from "@/context/AppProviders";
import { unavailableAuthService } from "@/services/auth/unavailable";
import type { AuthService } from "@/types/auth";
import type { CartItem } from "@/types/cart";
import type { Quote, QuoteLine } from "@/types/checkout";
import { products } from "./fixtures/catalog/products";

// The delivery address's pincode decides what fruit and veg can be delivered. Tests browse with 600002
// (tests/setup.ts) and deliver to an address in 560001.

const quoteMock = vi.hoisted(() => vi.fn());
vi.mock("@/services/checkout", async (original) => ({
  ...(await original<typeof import("@/services/checkout")>()),
  checkoutQuotes: { quote: (...args: unknown[]) => quoteMock(...args) },
}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn(), replace: vi.fn(), back: vi.fn(), prefetch: vi.fn() }),
  usePathname: () => "/checkout/address",
  useSearchParams: () => new URLSearchParams(),
}));

const tomatoes = products.find((p) => p.id === "p-tomatoes")!;
const cart: CartItem[] = [{ product_id: tomatoes.id, variant_id: "1kg", quantity: 2 }];
const address = {
  id: "a1", full_name: "Asha Rao", mobile: "9876543210", house: "12B", street: "MG Road", landmark: null, city: "Bengaluru",
  state: "Karnataka", pincode: "560001", type: "home", latitude: null, longitude: null,
};

function undeliverable(): Quote {
  const line: QuoteLine = {
    item_index: 0, product_id: tomatoes.id, variant_id: "1kg", vendor_id: "v", name: "Tomatoes", description: "1 kg", quantity: 2,
    unit_price: 4000, list_unit_price: 4000, line_total: 8000, stock_status: "in_stock", issue: "not_deliverable",
  };
  return {
    currency: "INR", lines: [line], unavailable: [], item_count: 2, subtotal: 8000, charges: [], total: 8000, serviceability: "not_checked",
    blockers: [{ code: "not_deliverable", message: "Some fruits or vegetables can't be delivered to your pincode. Remove them to continue." }],
    can_checkout: false, priced_at: "2026-11-28T10:00:00Z",
  };
}

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  quoteMock.mockReset();
  quoteMock.mockResolvedValue(undeliverable());
  localStorage.setItem("mithren.cart", JSON.stringify(cart));
  localStorage.setItem("mithren.addresses", JSON.stringify([address]));
  sessionStorage.setItem("mithren.checkout", JSON.stringify({ source: { kind: "cart" }, address_id: "a1" }));
});

describe("checkout address step", () => {
  it("points out a pincode different from the browsing one and lists what can't be delivered there", async () => {
    render(<AppProviders authService={unavailableAuthService}><AddressStep catalog={products} /></AppProviders>);
    expect(await screen.findByText(/Delivery address pincode \(560001\) differs from your browsing pincode \(600002\)\./)).toHaveTextContent(
      "Item availability and delivery eligibility are verified against your delivery address pincode (560001).");
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("This item can’t be delivered to 560001:");
    expect(within(alert).getByRole("listitem")).toHaveTextContent("Tomatoes");
    // Checked against the address pincode, not the browsing one; the step stays usable.
    expect(quoteMock).toHaveBeenLastCalledWith([{ product_id: tomatoes.id, variant_id: "1kg", quantity: 2 }], null, "560001");
    expect(screen.getByRole("button", { name: /Continue to review/ })).toBeInTheDocument();
  });

  it("says nothing extra when the address pincode is the browsing pincode and everything can be delivered", async () => {
    localStorage.setItem("mithren.addresses", JSON.stringify([{ ...address, pincode: "600002" }]));
    quoteMock.mockResolvedValue({ ...undeliverable(), lines: [{ ...undeliverable().lines[0]!, issue: undefined }], blockers: [], can_checkout: true });
    render(<AppProviders authService={unavailableAuthService}><AddressStep catalog={products} /></AppProviders>);
    await waitFor(() => expect(quoteMock).toHaveBeenCalledWith(expect.anything(), null, "600002"));
    expect(screen.queryByText(/differs from your browsing pincode/)).toBeNull();
    expect(screen.queryByRole("alert")).toBeNull();
  });
});

describe("checkout review step", () => {
  const signedIn: AuthService = {
    ...unavailableAuthService,
    mode: "backend",
    getSession: async () => ({ source: "backend", customer: { id: "c1", full_name: "Asha Rao", email: "a@example.com", phone: "+919876543210" } }),
  };

  it("says which items can't be delivered to the address pincode, and why, with a way to change the address", async () => {
    render(<AppProviders authService={signedIn}><ReviewStep catalog={products} /></AppProviders>);
    expect(await screen.findByRole("heading", { name: "Your cart needs attention" })).toBeInTheDocument();
    expect(screen.getByText(
      "Your delivery address pincode (560001) does not match your browsing pincode (600002), and the following item cannot be delivered to 560001:",
    )).toBeInTheDocument();
    const list = screen.getByRole("list", { name: "Items that can’t be delivered to 560001" });
    expect(within(list).getByRole("listitem")).toHaveTextContent("Tomatoes");
    expect(screen.getByRole("link", { name: "Change delivery address" })).toHaveAttribute("href", "/checkout/address");
    expect(screen.getByRole("link", { name: "Return to cart" })).toHaveAttribute("href", "/cart");
  });
});
