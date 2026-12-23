import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AddressStep } from "@/components/checkout/AddressStep";
import { ReviewStep } from "@/components/checkout/ReviewStep";
import { AppProviders } from "@/context/AppProviders";
import { unavailableAuthService } from "@/services/auth/unavailable";
import type { AuthService } from "@/types/auth";
import type { CartItem } from "@/types/cart";
import type { Quote, QuoteLine } from "@/types/checkout";
import { products } from "./fixtures/catalog/products";

// The delivery address's pincode is required, checked by the store, and decides what fruit and veg can be delivered.

const quoteMock = vi.hoisted(() => vi.fn());
vi.mock("@/services/checkout", async (original) => ({
  ...(await original<typeof import("@/services/checkout")>()),
  checkoutQuotes: { quote: (...args: unknown[]) => quoteMock(...args) },
}));
const push = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, refresh: vi.fn(), replace: vi.fn(), back: vi.fn(), prefetch: vi.fn() }),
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
  push.mockReset();
  quoteMock.mockResolvedValue(undeliverable());
  localStorage.setItem("mithren.cart", JSON.stringify(cart));
  localStorage.setItem("mithren.addresses", JSON.stringify([address]));
  sessionStorage.setItem("mithren.checkout", JSON.stringify({ source: { kind: "cart" }, address_id: "a1" }));
});

const fine = (): Quote => ({ ...undeliverable(), lines: [{ ...undeliverable().lines[0]!, issue: undefined }], blockers: [], can_checkout: true });
const refused = (pincode: string): Quote => ({ ...fine(), blockers: [{ code: "invalid_pincode", message: `${pincode} isn't a valid Indian pincode. Check it and try again.` }], can_checkout: false });
const openStep = (authService: AuthService = unavailableAuthService) => render(<AppProviders authService={authService}><AddressStep catalog={products} /></AppProviders>);

describe("checkout address step", () => {
  it("lists what can't be delivered to the address and doesn't open the review", async () => {
    openStep();
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("This item can’t be delivered to 560001:");
    expect(within(alert).getByRole("listitem")).toHaveTextContent("Tomatoes");
    expect(quoteMock).toHaveBeenLastCalledWith([{ product_id: tomatoes.id, variant_id: "1kg", quantity: 2 }], null, "560001");
    fireEvent.click(screen.getByRole("button", { name: /Continue to review/ }));
    expect(screen.getByText(/Choose an address we can deliver these items to/)).toBeInTheDocument();
    expect(push).not.toHaveBeenCalled();
  });

  it("continues when everything can be delivered", async () => {
    quoteMock.mockResolvedValue(fine());
    openStep();
    await waitFor(() => expect(quoteMock).toHaveBeenCalledWith(expect.anything(), null, "560001"));
    expect(screen.queryByRole("alert")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Continue to review/ }));
    expect(push).toHaveBeenCalledWith("/checkout/review");
  });

  it("won't continue with a saved address whose pincode the store refuses", async () => {
    quoteMock.mockResolvedValue(refused("560001"));
    openStep();
    expect(await screen.findByText(/560001 isn't a valid Indian pincode/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Continue to review/ }));
    expect(push).not.toHaveBeenCalled();
  });
});

describe("the PIN code field", () => {
  const pin = () => screen.getByLabelText("PIN code");
  const type = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
  const save = () => fireEvent.click(screen.getByRole("button", { name: "Save and use this address" }));
  const fill = (pincode: string) => {
    type("Full name", "Asha Rao");
    type("Mobile number", "9876543210");
    type("House / flat / building", "12B");
    type("Street and locality", "MG Road");
    type("City", "Bengaluru");
    type("State", "Karnataka");
    type("PIN code", pincode);
  };
  beforeEach(() => {
    localStorage.setItem("mithren.addresses", "[]");
    quoteMock.mockImplementation(async (_items, _address, pincode) => (pincode === "123456" ? refused(pincode) : fine()));
  });

  it("is marked required, and is refused when empty or malformed", async () => {
    openStep();
    await screen.findByRole("heading", { name: "Add a delivery address" });
    expect(pin()).toHaveAttribute("aria-required", "true");
    expect(pin().closest("div")).toHaveTextContent("PIN code*");
    fill("");
    save();
    expect(screen.getByText("Enter your PIN code")).toBeInTheDocument();
    expect(pin()).toHaveFocus();
    for (const bad of ["000000", "60000", "60000a"]) {
      type("PIN code", bad);
      save();
      expect(screen.getByText("Enter a valid 6-digit Indian PIN code")).toBeInTheDocument();
    }
    expect(JSON.parse(localStorage.getItem("mithren.addresses")!)).toEqual([]);
  });

  it("says so on the field when the store doesn't know the pincode, and saves once it is corrected", async () => {
    openStep();
    await screen.findByRole("heading", { name: "Add a delivery address" });
    fill("123456");
    expect(await screen.findByText(/123456 isn't a valid Indian pincode/)).toHaveAttribute("id", "address-pincode-error");
    save();
    expect(pin()).toHaveFocus();
    expect(JSON.parse(localStorage.getItem("mithren.addresses")!)).toEqual([]);
    type("PIN code", "560001");
    expect(screen.queryByText(/123456 isn't a valid/)).toBeNull();
    save();
    await waitFor(() => expect(JSON.parse(localStorage.getItem("mithren.addresses")!)).toMatchObject([{ pincode: "560001" }]));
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
    expect(screen.getByText("The following item cannot be delivered to your delivery address PIN code (560001):")).toBeInTheDocument();
    const list = screen.getByRole("list", { name: "Items that can’t be delivered to 560001" });
    expect(within(list).getByRole("listitem")).toHaveTextContent("Tomatoes");
    expect(screen.getByRole("link", { name: "Change delivery address" })).toHaveAttribute("href", "/checkout/address");
    expect(screen.getByRole("link", { name: "Return to cart" })).toHaveAttribute("href", "/cart");
  });

  it("offers no way to order with a refused pincode", async () => {
    quoteMock.mockResolvedValue(refused("560001"));
    render(<AppProviders authService={signedIn}><ReviewStep catalog={products} /></AppProviders>);
    expect(await screen.findByRole("heading", { name: "Check your delivery PIN code" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Place order/ })).toBeNull();
    expect(screen.getByRole("link", { name: "Change delivery address" })).toHaveAttribute("href", "/checkout/address");
  });
});
