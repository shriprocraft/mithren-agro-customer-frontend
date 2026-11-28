import { sellerPartStatuses, type Order, type OrderStatus, type SellerPart, type SellerPartStatus } from "@/types/order";

export const orderStatusLabels: Record<OrderStatus, string> = {
  order_placed: "Order Placed",
  order_confirmed: "Order Confirmed",
  preparing: "Preparing Order",
  ready_for_dispatch: "Ready for Dispatch",
  out_for_delivery: "Out for Delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export const orderStatusDescriptions: Record<OrderStatus, string> = {
  order_placed: "We have received your order.",
  order_confirmed: "The seller has accepted your order.",
  preparing: "Your items are being picked and packed.",
  ready_for_dispatch: "Your order is packed and waiting for pickup.",
  out_for_delivery: "Your order is on its way to you.",
  delivered: "Your order has been delivered.",
  cancelled: "This order was cancelled.",
};

/** Each seller part of a split order, in the customer's words. */
export const sellerPartStatusLabels: Record<SellerPartStatus, string> = {
  awaiting_acceptance: "Waiting for the seller",
  accepted: "Accepted",
  packed: "Packed",
  shipped: "On its way",
  delivered: "Delivered",
  rejected: "Rejected by the seller",
  cancelled: "Cancelled",
};

/** Seller-order and delivery words the API or a seller tool may use, in the customer's part statuses. */
const PART_STATUS_ALIASES: Record<string, SellerPartStatus> = {
  pending: "awaiting_acceptance", placed: "awaiting_acceptance",
  confirmed: "accepted", order_confirmed: "accepted",
  preparing: "accepted", ready_for_dispatch: "packed",
  dispatched: "shipped", on_its_way: "shipped", out_for_delivery: "shipped", in_transit: "shipped", picked_up: "shipped",
};

/** A seller part's status as one of the customer's part statuses (unknown words count as waiting). */
export function normalizePartStatus(status: string): SellerPartStatus {
  if ((sellerPartStatuses as readonly string[]).includes(status)) return status as SellerPartStatus;
  return PART_STATUS_ALIASES[status] ?? "awaiting_acceptance";
}

/** How far a part has got, 0 (placed) to 4 (delivered), on its own tracker. */
export const partStageIndex: Record<SellerPartStatus, number> = {
  awaiting_acceptance: 0, accepted: 1, packed: 2, shipped: 3, delivered: 4, rejected: 0, cancelled: 0,
};

/** Each seller's tracker: placed → confirmed → ready for dispatch → out for delivery → delivered. A courier
 * part stops at packed (the courier delivers it). */
export const partStageLabels = { placed: "Order Placed", accepted: "Confirmed", packed: "Ready for Dispatch", shipped: "Out for Delivery", delivered: "Delivered" } as const;
export const courierPartStageLabels = { placed: "Order Placed", accepted: "Confirmed", packed: "Packed" } as const;

export interface SplitProgress {
  /** "Partially Dispatched" or "Partially Delivered". */
  label: string;
  /** e.g. "1 of 2 sellers has dispatched their items — see individual seller timelines below." */
  note: string;
}

/**
 * For an order split across sellers who are at different stages: some have dispatched (or delivered) their
 * items while others haven't. The order's own status follows the seller furthest behind, so this says what
 * the others have done. Null for single-seller orders and when every seller going ahead is at the same point.
 */
export function splitProgress(order: Pick<Order, "status" | "seller_parts">): SplitProgress | null {
  if (order.status === "cancelled" || order.status === "delivered") return null;
  const going = (order.seller_parts ?? []).filter((part) => !isDroppedPart(part.status));
  if (going.length < 2) return null;
  const delivered = going.filter((part) => part.status === "delivered").length;
  const dispatched = going.filter((part) => part.status === "shipped" || part.status === "delivered").length;
  const sellers = (n: number) => `${n} of ${going.length} sellers ${n === 1 ? "has" : "have"}`;
  if (delivered > 0 && delivered < going.length) {
    return { label: "Partially Delivered", note: `${sellers(delivered)} delivered their items — see individual seller timelines below.` };
  }
  if (dispatched > 0 && dispatched < going.length) {
    return { label: "Partially Dispatched", note: `${sellers(dispatched)} dispatched their items — see individual seller timelines below.` };
  }
  return null;
}

/** A part that will not be delivered (and is not charged). */
export const isDroppedPart = (status: SellerPartStatus) => status === "rejected" || status === "cancelled";

/** The label for one seller part, saying who cancelled it. */
export function sellerPartLabel(part: Pick<SellerPart, "status" | "cancelled_by">): string {
  if (part.status === "cancelled") return part.cancelled_by === "customer" ? "Cancelled by you" : "Cancelled by the seller";
  return sellerPartStatusLabels[part.status];
}
