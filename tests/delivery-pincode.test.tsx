import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TrackingTimeline } from "@/components/orders/TrackingTimeline";
import { PurchasePanel } from "@/components/products/PurchasePanel";
import { AppProviders } from "@/context/AppProviders";
import { isPincode, pincodeFromCookie } from "@/lib/pincode";
import { unavailableAuthService } from "@/services/auth/unavailable";
import type { Order } from "@/types/order";
import { products } from "./fixtures/catalog/products";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn(), prefetch: vi.fn() }), usePathname: () => "/", useSearchParams: () => new URLSearchParams() }));

describe("delivery pincode", () => {
  afterEach(() => vi.restoreAllMocks());

  it("reads only a valid 6-digit pincode from cookies", () => {
    expect(pincodeFromCookie("a=1; mithren_pincode=641010; b=2")).toBe("641010");
    expect(pincodeFromCookie("mithren_pincode=041010")).toBeNull();
    expect(pincodeFromCookie("mithren_pincode=64101")).toBeNull();
    expect(pincodeFromCookie(undefined)).toBeNull();
    expect(isPincode("600002")).toBe(true);
  });

  it("asks a visitor without a pincode for one, and won't close until a valid one is saved", async () => {
    document.cookie = "mithren_pincode=; path=/; max-age=0";
    window.localStorage.clear();
    const reload = vi.fn();
    vi.spyOn(window, "location", "get").mockReturnValue({ ...window.location, reload, protocol: "http:" } as Location);
    render(<AppProviders authService={unavailableAuthService}><p>Shop</p></AppProviders>);
    const dialog = await screen.findByRole("dialog", { name: "Where should we deliver?" });
    expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
    fireEvent.keyDown(dialog, { key: "Escape" });
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Delivery pincode"), { target: { value: "64101" } });
    fireEvent.click(screen.getByRole("button", { name: "Save pincode" }));
    expect(screen.getByText("Enter a valid 6-digit pincode.")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Delivery pincode"), { target: { value: "641010" } });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Save pincode" })));
    expect(pincodeFromCookie(document.cookie)).toBe("641010");
    expect(window.localStorage.getItem("mithren.delivery-pincode")).toBe("641010");
    expect(reload).toHaveBeenCalled();
  });

  it("explains a fruit or vegetable that can't be delivered, instead of offering to buy it", () => {
    const veg = { ...products[0]!, local_delivery: true, deliverable: false };
    render(<AppProviders authService={unavailableAuthService}><PurchasePanel product={veg} pincode="641010" /></AppProviders>);
    expect(screen.getByRole("alert")).toHaveTextContent("Not deliverable to pincode 641010");
    expect(screen.queryByRole("button", { name: /add to cart/i })).toBeNull();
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
