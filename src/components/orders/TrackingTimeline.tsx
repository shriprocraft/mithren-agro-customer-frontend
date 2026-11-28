import Link from "next/link";
import { BadgeCheck, Check, ClipboardCheck, House, Package, PackageOpen, Truck, XCircle, type LucideIcon } from "lucide-react";
import { formatOrderTime } from "@/components/orders/OrderDetails";
import { SplitNotice } from "@/components/orders/SellerParts";
import { orderStatusDescriptions, orderStatusLabels, splitProgress } from "@/lib/orders";
import { cn } from "@/lib/utils";
import { orderStatuses, type CancelledBy, type Order } from "@/types/order";

const cancelledBy: Record<CancelledBy, string> = {
  customer: "by you",
  seller: "by the seller",
  platform: "by Mithren Agro",
};

const icons: Record<(typeof orderStatuses)[number], LucideIcon> = {
  order_placed: ClipboardCheck,
  order_confirmed: BadgeCheck,
  preparing: PackageOpen,
  ready_for_dispatch: Package,
  out_for_delivery: Truck,
  delivered: House,
};

/**
 * Six-stage order timeline. Completed stages are filled green with a tick, the current stage is
 * ringed and labelled "Current", pending stages are outlined and muted. The connecting line is green
 * up to the current stage. Vertical on phones, horizontal from md up. State is also given as text.
 */
const COURIER_STAGES = ["order_placed", "order_confirmed", "ready_for_dispatch"] as const;
const COURIER_LABELS = { order_placed: "Order Placed", order_confirmed: "Accepted", ready_for_dispatch: "Packed" } as const;

/** Shown on orders with items shipped by courier rather than delivered by Mithren Agro. */
export function CourierNotice({ mixed = false }: { mixed?: boolean }) {
  return (
    <div role="note" className="mb-5 flex gap-3 rounded-2xl border border-primary/30 bg-secondary p-4 text-sm text-secondary-foreground">
      <Truck className="mt-0.5 size-5 shrink-0 text-brand" aria-hidden="true" />
      <p>
        <span className="font-semibold">
          {mixed ? "Items other than fruits and vegetables will be delivered within 7 working days." : "Your order will be delivered within 7 working days."}
        </span>{" "}
        If not received within 7 working days, please contact our Support Team.{" "}
        <Link href="/support#contact" className="font-semibold text-primary underline underline-offset-4">Contact Support</Link>
      </p>
    </div>
  );
}

/** Sellers at different stages: what the ones ahead have done (the bar follows the one furthest behind). */
function PartialProgress({ order }: { order: Order }) {
  const partial = splitProgress(order);
  if (!partial) return null;
  return (
    <p role="status" className="mb-6 flex gap-3 rounded-2xl border border-primary/30 bg-secondary p-4 text-sm text-secondary-foreground">
      <Truck className="mt-0.5 size-5 shrink-0 text-brand" aria-hidden="true" />
      <span>
        <span className="font-semibold">{partial.label}.</span> {partial.note}{" "}
        <span className="text-muted-foreground">The steps below follow the seller furthest behind.</span>
      </span>
    </p>
  );
}

export function TrackingTimeline({ order }: { order: Order }) {
  const reachedAt = Object.fromEntries(order.history.map((event) => [event.status, event.at]));
  if (order.status === "cancelled") {
    const at = reachedAt.cancelled ?? order.cancelled_at;
    return (
      <p role="status" className="flex gap-3 rounded-2xl bg-secondary p-4 text-sm text-secondary-foreground">
        <XCircle className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
        <span>
          <span className="font-semibold">This order was cancelled{order.cancelled_by && ` ${cancelledBy[order.cancelled_by]}`}</span>
          {at && <> on <time dateTime={at}>{formatOrderTime(at)}</time></>}. Nothing will be delivered and nothing is due.
          {order.cancel_reason && <span className="mt-1 block">Reason: {order.cancel_reason}</span>}
        </span>
      </p>
    );
  }
  // Courier orders (no fruits or vegetables) show only placed, accepted and packed: the courier delivers them.
  const courier = order.fulfilment === "courier";
  const stages: readonly (typeof orderStatuses)[number][] = courier ? COURIER_STAGES : orderStatuses;
  const labels: Record<string, string> = courier ? { ...orderStatusLabels, ...COURIER_LABELS } : orderStatusLabels;
  const position = stages.indexOf(order.status as (typeof orderStatuses)[number]);
  // A courier order past "packed" (shipped) still shows packed: the courier delivers it.
  const currentIndex = courier && position === -1 ? stages.length - 1 : position;

  return (
    <>
    {/* Split orders: a seller rejecting its part is said here, not hidden behind the stages. */}
    <SplitNotice order={order} />
    <PartialProgress order={order} />
    {(order.fulfilment === "courier" || order.fulfilment === "mixed") && <CourierNotice mixed={order.fulfilment === "mixed"} />}
    <ol aria-label="Order progress" className={cn("grid gap-0", courier ? "md:grid-cols-3" : "md:grid-cols-6")}>
      {stages.map((status, index) => {
        const state = index < currentIndex ? "completed" : index === currentIndex ? "current" : "pending";
        const Icon = state === "completed" ? Check : icons[status];
        const isLast = index === stages.length - 1;
        return (
          <li key={status} aria-current={state === "current" ? "step" : undefined} className="relative flex gap-4 pb-8 md:flex-col md:items-center md:gap-3 md:pb-0 md:text-center">
            {/* Connector to the next stage: vertical on phones, horizontal from md. */}
            {!isLast && (
              <span
                aria-hidden="true"
                className={cn(
                  "absolute top-12 bottom-0 left-[1.375rem] w-0.5 md:top-[1.375rem] md:right-[-50%] md:bottom-auto md:left-1/2 md:h-0.5 md:w-auto",
                  index < currentIndex ? "bg-primary" : "bg-border",
                )}
              />
            )}
            <span
              className={cn(
                "relative z-10 grid size-11 shrink-0 place-items-center rounded-full",
                state === "completed" && "bg-primary text-primary-foreground",
                state === "current" && "bg-primary text-primary-foreground ring-4 ring-secondary",
                state === "pending" && "border-2 border-border bg-background text-muted-foreground",
              )}
            >
              <Icon className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 pt-1 md:px-1 md:pt-0">
              <p className={cn("font-medium", state === "pending" && "text-muted-foreground")}>
                {labels[status]}
                {state === "current" && <span className="ml-2 rounded-full bg-secondary px-2 py-0.5 text-xs font-semibold text-secondary-foreground md:mt-1 md:ml-0 md:block md:w-fit md:mx-auto">Current</span>}
              </p>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {state === "pending" ? "Pending" : orderStatusDescriptions[status]}
                <span className="sr-only">{state === "completed" ? " (completed)" : state === "current" ? " (current stage)" : ""}</span>
              </p>
              {reachedAt[status] && <p className="mt-0.5 text-xs text-muted-foreground"><time dateTime={reachedAt[status]}>{formatOrderTime(reachedAt[status])}</time></p>}
            </div>
          </li>
        );
      })}
    </ol>
    </>
  );
}
