import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { TrackingTimeline } from "@/components/orders/TrackingTimeline";
import { AppProviders } from "@/context/AppProviders";
import { unavailableAuthService } from "@/services/auth/unavailable";
import type { AuthService } from "@/types/auth";
import type { Order } from "@/types/order";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn(), prefetch: vi.fn() }), usePathname: () => "/", useSearchParams: () => new URLSearchParams() }));

const signedIn: AuthService = {
  ...unavailableAuthService,
  mode: "backend",
  getSession: async () => ({ source: "backend", customer: { id: "c1", full_name: "Asha Rao", email: "a@example.com", phone: "+919876543210" } }),
};

// The delivery pincode is asked for with the delivery address, at checkout (tests/checkout-pincode.test.tsx).
describe("delivery pincode", () => {
  it.each([["a guest", unavailableAuthService], ["a customer who just signed in", signedIn]])("never asks %s for a pincode, in a dialog or in the header", async (_who, authService) => {
    render(<AppProviders authService={authService}><SiteHeader catalog={[]} /><p>Shop</p></AppProviders>);
    if (authService === signedIn) await screen.findByRole("button", { name: "Account: signed in as Asha Rao" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.queryByText(/deliver(ing)? to|pincode/i)).toBeNull();
    for (const name of [/wishlist/i, /cart/i, /account/i]) expect(screen.getByRole("button", { name })).toBeInTheDocument();
  });

  it("shows courier orders as placed, accepted and packed, with the 7-working-day notice", () => {
    const order = {
      id: "MA-1", created_at: "2026-11-27T10:00:00Z", status: "ready_for_dispatch", fulfilment: "courier", items: [], history: [],
      address: { full_name: "A", mobile: "9", house: "1", street: "S", city: "C", state: "Tamil Nadu", pincode: "600002", type: "home" },
      payment_method: "cod", payment_status: "pending", subtotal: 0, charges: [], total: 0, item_count: 0, seller_parts: [],
    } as unknown as Order;
    render(<TrackingTimeline order={order} />);
    const steps = screen.getByRole("list", { name: "Order progress" }).querySelectorAll("li");
    expect([...steps].map((li) => li.textContent)).toEqual([expect.stringContaining("Order Placed"), expect.stringContaining("Accepted"), expect.stringContaining("Packed")]);
    expect(screen.getByRole("note")).toHaveTextContent("Your order will be delivered within 7 working days. If not received within 7 working days, please contact our Support Team.");
    expect(screen.getByRole("link", { name: "Contact Support" })).toHaveAttribute("href", "/support#contact");
  });
});
