import { act, render, screen, within } from "@testing-library/react";
import { Suspense } from "react";
import { describe, expect, it, vi } from "vitest";
import { TrackingView } from "@/components/orders/TrackingView";
import { AppProviders } from "@/context/AppProviders";
import { normalizePartStatus, splitProgress } from "@/lib/orders";
import { ApiError } from "@/lib/api-client";
import { toOrder, type ApiOrder, type OrdersService } from "@/services/orders";
import { unavailableAuthService } from "@/services/auth/unavailable";
import type { AuthService } from "@/types/auth";
import type { Order } from "@/types/order";

// A two-seller order: the fruit seller (Alphonso Mangoes) has dispatched or delivered, while the other
// seller (Lip Balm, shipped by courier) has only accepted. The order as a whole follows the slower seller.

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn(), prefetch: vi.fn(), refresh: vi.fn() }),
  usePathname: () => "/orders/MA-20261128-MANGO1/tracking",
  useSearchParams: () => new URLSearchParams(),
}));

const ORDER = "MA-20261128-MANGO1";
const signedIn: AuthService = {
  ...unavailableAuthService,
  mode: "backend",
  getSession: async () => ({ source: "backend", customer: { id: "c1", full_name: "Asha Rao", email: "a@example.com", phone: "+919876543210" } }),
};
const address = {
  id: "a1", full_name: "Asha Rao", mobile: "9876543210", house: "12B", street: "MG Road", landmark: null, city: "Chennai",
  state: "Tamil Nadu", pincode: "600002", type: "home" as const, latitude: null, longitude: null,
};

function order(mangoes: "shipped" | "delivered" | "out_for_delivery", extra: Partial<ApiOrder> = {}): ApiOrder {
  const reached = ["placed", "accepted", "packed", "shipped", ...(mangoes === "delivered" ? ["delivered"] : [])];
  const times: Record<string, string> = { placed: "2026-11-28T04:30:00Z", accepted: "2026-11-28T05:00:00Z", packed: "2026-11-28T06:00:00Z",
    shipped: "2026-11-28T07:00:00Z", delivered: "2026-11-28T09:00:00Z" };
  return {
    id: ORDER, order_number: ORDER, created_at: "2026-11-28T04:30:00Z", status: "order_confirmed", fulfilment: "mixed",
    payment_method: "cod", payment_status: "pending",
    items: [
      { kind: "product", product_id: "p-mango", vendor_id: "v1", name: "Alphonso Mangoes", unit: "1 kg", category_slug: "fruits",
        image_src: "/m.jpg", image_alt: "Mangoes", unit_price: 40000, list_unit_price: 40000, quantity: 1, line_total: 40000 },
      { kind: "product", product_id: "p-balm", vendor_id: "v2", name: "Lip Balm", unit: "10 g", category_slug: "personal-care",
        image_src: "/b.jpg", image_alt: "Lip balm", unit_price: 15000, list_unit_price: 15000, quantity: 1, line_total: 15000 },
    ],
    address, subtotal: 55000, charges: [], total: 55000, payable_total: 55000, cancellable: false, cancel_unavailable: "seller_accepted",
    history: [{ status: "order_placed", at: "2026-11-28T04:30:00Z" }, { status: "order_confirmed", at: "2026-11-28T05:10:00Z" }],
    seller_parts: [
      { reference: "SO-000201", vendor_id: "v1", seller_name: "Ratnagiri Orchards", status: mangoes as never, fulfilment: "local",
        updated_at: times[reached.at(-1)!]!, amount: 40000,
        items: [{ product_id: "p-mango", name: "Alphonso Mangoes", quantity: 1, line_total: 40000 }],
        timeline: reached.map((stage) => ({ stage: stage as never, at: times[stage]! })) },
      { reference: "SO-000202", vendor_id: "v2", seller_name: "Herbal Basics", status: "accepted", fulfilment: "courier",
        updated_at: "2026-11-28T05:10:00Z", amount: 15000,
        items: [{ product_id: "p-balm", name: "Lip Balm", quantity: 1, line_total: 15000 }],
        timeline: [{ stage: "placed", at: "2026-11-28T04:30:00Z" }, { stage: "accepted", at: "2026-11-28T05:10:00Z" }] },
    ],
    ...extra,
  };
}

async function track(apiOrder: ApiOrder) {
  const shown: Order = toOrder(apiOrder);
  const orders = {
    list: vi.fn(async () => [shown]), get: vi.fn(async () => shown),
    place: vi.fn(async () => { throw new ApiError("x", "x", 500); }), cancel: vi.fn(),
  } as unknown as OrdersService;
  await act(async () => {
    render(<AppProviders authService={signedIn} ordersService={orders}><Suspense fallback={null}><TrackingView params={Promise.resolve({ orderId: ORDER })} /></Suspense></AppProviders>);
  });
}

const sellerCard = (name: string) => screen.getByRole("listitem", { name: new RegExp(`^${name}:`) });

describe("tracking an order split across sellers at different stages", () => {
  it("says the order is partially dispatched and shows the fruit seller on its way with its own times", async () => {
    await track(order("shipped"));
    expect(await screen.findByText("Partially Dispatched", { selector: "dd" })).toBeInTheDocument();
    expect(screen.getByText(/1 of 2 sellers has dispatched their items — see individual seller timelines below\./)).toBeInTheDocument();
    // The overall bar still follows the slower seller.
    expect(within(screen.getByRole("list", { name: "Order progress" })).getByText("Order Confirmed").closest("li")).toHaveAttribute("aria-current", "step");

    const mangoes = sellerCard("Ratnagiri Orchards");
    expect(within(mangoes).getByText("On its way")).toBeInTheDocument();
    const steps = within(within(mangoes).getByRole("list", { name: "Ratnagiri Orchards progress" })).getAllByRole("listitem");
    expect(steps.map((step) => step.textContent)).toEqual([
      expect.stringContaining("Order Placed"), expect.stringContaining("Confirmed"), expect.stringContaining("Ready for Dispatch"),
      expect.stringContaining("Out for Delivery"), expect.stringContaining("Delivered"),
    ]);
    expect(steps[3]).toHaveAttribute("aria-current", "step");
    expect(steps[3]!.querySelector("time")).toHaveAttribute("dateTime", "2026-11-28T07:00:00Z");
    expect(steps[4]).toHaveTextContent("(pending)");

    // The courier seller has only accepted: placed → confirmed → packed, on confirmed.
    const balm = sellerCard("Herbal Basics");
    expect(within(balm).getByText("Accepted")).toBeInTheDocument();
    const balmSteps = within(within(balm).getByRole("list", { name: "Herbal Basics progress" })).getAllByRole("listitem");
    expect(balmSteps.map((step) => step.textContent?.split("(")[0])).toEqual([
      expect.stringContaining("Order Placed"), expect.stringContaining("Confirmed"), expect.stringContaining("Packed"),
    ]);
    expect(balmSteps[1]).toHaveAttribute("aria-current", "step");
  });

  it("says the order is partially delivered once the fruit seller has delivered", async () => {
    await track(order("delivered"));
    expect(await screen.findByText("Partially Delivered", { selector: "dd" })).toBeInTheDocument();
    expect(screen.getByText(/1 of 2 sellers has delivered their items — see individual seller timelines below\./)).toBeInTheDocument();
    const steps = within(screen.getByRole("list", { name: "Ratnagiri Orchards progress" })).getAllByRole("listitem");
    expect(steps[4]).toHaveAttribute("aria-current", "step");
    expect(steps[4]!.querySelector("time")).toHaveAttribute("dateTime", "2026-11-28T09:00:00Z");
  });

  it("maps delivery words such as out_for_delivery or dispatched to On its way", async () => {
    await track(order("out_for_delivery"));
    expect(within(sellerCard("Ratnagiri Orchards")).getByText("On its way")).toBeInTheDocument();
    expect(await screen.findByText("Partially Dispatched", { selector: "dd" })).toBeInTheDocument();
    expect(["dispatched", "on_its_way", "out_for_delivery", "confirmed", "pending", "ready_for_dispatch", "delivered"].map(normalizePartStatus))
      .toEqual(["shipped", "shipped", "shipped", "accepted", "awaiting_acceptance", "packed", "delivered"]);
  });

  it("shows a single-seller order out for delivery and then delivered, with the delivery partner's times", async () => {
    const single = (status: "out_for_delivery" | "delivered") => {
      const o = order(status === "delivered" ? "delivered" : "shipped", {
        status, fulfilment: "local",
        history: [
          { status: "order_placed", at: "2026-11-28T04:30:00Z" }, { status: "order_confirmed", at: "2026-11-28T05:00:00Z" },
          { status: "ready_for_dispatch", at: "2026-11-28T06:00:00Z" }, { status: "out_for_delivery", at: "2026-11-28T07:00:00Z" },
          ...(status === "delivered" ? [{ status: "delivered" as const, at: "2026-11-28T11:15:17Z" }] : []),
        ],
      });
      o.items = o.items.slice(0, 1);
      o.seller_parts = o.seller_parts!.slice(0, 1);
      return o;
    };
    await track(single("out_for_delivery"));
    expect(await screen.findByText("Out for Delivery", { selector: "dd" })).toBeInTheDocument();
    const bar = within(screen.getByRole("list", { name: "Order progress" })).getAllByRole("listitem");
    expect(bar[4]).toHaveAttribute("aria-current", "step");
    expect(bar[4]!.querySelector("time")).toHaveAttribute("dateTime", "2026-11-28T07:00:00Z");
    expect(bar[5]).toHaveTextContent("Pending");
  });

  it("shows a single-seller order delivered at the delivery partner's time", async () => {
    const o = order("delivered", {
      status: "delivered", fulfilment: "local",
      history: [
        { status: "order_placed", at: "2026-11-28T04:30:00Z" }, { status: "order_confirmed", at: "2026-11-28T05:00:00Z" },
        { status: "ready_for_dispatch", at: "2026-11-28T06:00:00Z" }, { status: "out_for_delivery", at: "2026-11-28T07:00:00Z" },
        { status: "delivered", at: "2026-11-28T11:15:17Z" },
      ],
    });
    o.items = o.items.slice(0, 1);
    o.seller_parts = o.seller_parts!.slice(0, 1);
    await track(o);
    expect(await screen.findByText("Delivered", { selector: "dd" })).toBeInTheDocument();
    const bar = within(screen.getByRole("list", { name: "Order progress" })).getAllByRole("listitem");
    expect(bar[5]).toHaveAttribute("aria-current", "step");
    expect(bar[5]!.querySelector("time")).toHaveAttribute("dateTime", "2026-11-28T11:15:17Z");
    expect(bar[4]!.querySelector("time")).toHaveAttribute("dateTime", "2026-11-28T07:00:00Z");
    expect(screen.queryByText(/Partially/)).toBeNull();
  });

  it("keeps saying partially delivered while the courier seller has only packed", async () => {
    const o = order("delivered", { status: "ready_for_dispatch" });
    o.seller_parts![1] = { ...o.seller_parts![1]!, status: "packed",
      timeline: [...o.seller_parts![1]!.timeline!, { stage: "packed", at: "2026-11-28T08:00:00Z" }] };
    await track(o);
    expect(await screen.findByText("Partially Delivered", { selector: "dd" })).toBeInTheDocument();
    const mango = within(screen.getByRole("list", { name: "Ratnagiri Orchards progress" })).getAllByRole("listitem");
    expect(mango[4]).toHaveAttribute("aria-current", "step");
    const balm = within(screen.getByRole("list", { name: "Herbal Basics progress" })).getAllByRole("listitem");
    expect(balm[2]).toHaveAttribute("aria-current", "step");
  });

  it("keeps a single-seller order on the one progress bar, with no partial summary", async () => {
    const single = order("shipped", { status: "out_for_delivery" });
    single.seller_parts = single.seller_parts!.slice(0, 1);
    await track(single);
    expect(await screen.findByText("Out for Delivery", { selector: "dd" })).toBeInTheDocument();
    expect(screen.queryByText(/Partially/)).toBeNull();
    expect(screen.getByRole("list", { name: "Order progress" })).toBeInTheDocument();
    expect(screen.queryByRole("list", { name: "Ratnagiri Orchards progress" })).toBeNull();
    expect(splitProgress(toOrder(single))).toBeNull();
  });
});
