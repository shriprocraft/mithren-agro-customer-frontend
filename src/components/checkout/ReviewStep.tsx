"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MapPin, PackageCheck, ShoppingCart } from "lucide-react";
import { ItemList } from "@/components/checkout/ItemList";
import { LoadingState, MessageState } from "@/components/checkout/PageState";
import { OrderSummary } from "@/components/checkout/OrderSummary";
import { Button } from "@/components/ui/button";
import { useAddressBook } from "@/context/AddressBookContext";
import { useBackendCustomerId } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useCheckout } from "@/context/CheckoutContext";
import { useOrders } from "@/context/OrdersContext";
import { useCheckoutLines } from "@/hooks/useCheckoutLines";
import { quoteErrorMessage, useCheckoutQuote } from "@/hooks/useCheckoutQuote";
import { addressTypeLabels, formatAddressLine, isValidAddress } from "@/lib/address";
import { checkoutBlocker, summarize } from "@/lib/cart";
import { ApiError } from "@/lib/api-client";
import { applyQuote, otherBlocker, pincodeProblem, quoteFingerprint, toQuoteItems, undeliverableNames } from "@/lib/checkout-quote";
import type { Product } from "@/types/catalog";
import type { Quote } from "@/types/checkout";

// Final check before ordering. "Place order" re-validates everything, is guarded against double
// submission, places the order, and only then removes the purchased items from the cart.
// The order is a Cash on Delivery order placed through the API at the prices on screen: if the
// server's price differs, nothing is placed and the new quote is shown for review.
export function ReviewStep({ catalog }: { catalog: Product[] }) {
  const router = useRouter();
  const { addresses, hydrated: addressesReady } = useAddressBook();
  const { session, finish } = useCheckout();
  const { removeItems } = useCart();
  const { placeServerOrder, hydrated: ordersReady } = useOrders();
  const { lines, items, missing, isBuyNow, ready } = useCheckoutLines(catalog);
  const backendCustomerId = useBackendCustomerId();
  const address = addresses.find((a) => a.id === session.address_id);
  // The server prices this order for this address. Only an address from the customer's account is
  // sent: browser-stored addresses mean nothing to the API.
  const quoteAddressId = backendCustomerId && address ? address.id : null;
  // A browser-stored address is checked by its pincode (an account address by its id, which has it).
  const { state: quote, refresh } = useCheckoutQuote(items, quoteAddressId, ready && addressesReady, address?.pincode ?? null);
  const placing = useRef(false);
  // One key per order attempt at one price: a retry after a lost response returns the same order.
  const attempt = useRef<{ version: string; key: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  if (!ready || !addressesReady || !ordersReady) return <LoadingState label="Preparing your order…" />;
  // Once placed, the cart empties before navigation finishes; keep showing progress, not "empty cart".
  if (busy) return <LoadingState label="Placing your order…" />;
  // Nothing to check out: no quote is asked for an empty cart, so never wait for one, and never show a
  // quote left over from before the cart emptied (another tab, or the order that was just placed).
  const hasItems = items.length > 0;
  if (hasItems && quote.status === "loading" && !quote.quote) return <LoadingState label="Checking prices and stock…" />;

  const quoted = hasItems && quote.quote ? applyQuote(lines, items, quote.quote) : null;
  const shownLines = quoted?.lines ?? lines;
  const blocker = !hasItems
    ? checkoutBlocker(lines)
    : missing.length > 0
      ? "Some items in your cart couldn’t be shown here. Return to your cart to check them."
      : quote.status === "error" && !quote.quote
      ? quote.message
      : quoted
        ? quoted.blocker
        : checkoutBlocker(lines);
  // The address's pincode doesn't exist or doesn't fit the address: only the address can fix it.
  const badPincode = hasItems ? pincodeProblem(quote.quote) : null;
  if (badPincode && address) {
    return (
      <MessageState icon={MapPin} title="Check your delivery PIN code"
        actions={<Button asChild><Link href="/checkout/address">Change delivery address</Link></Button>}>
        {badPincode}
      </MessageState>
    );
  }
  // Items that can't be delivered to the address pincode: say which, and to which pincode.
  const undeliverable = hasItems && quote.quote ? undeliverableNames(quote.quote) : [];
  if (blocker && undeliverable.length > 0 && address) {
    const pin = address.pincode;
    const noun = undeliverable.length === 1 ? "item" : "items";
    const other = otherBlocker(quote.quote);
    return (
      <MessageState icon={MapPin} title="Your cart needs attention"
        actions={
          <>
            <Button asChild><Link href="/checkout/address">Change delivery address</Link></Button>
            <Button asChild variant="outline"><Link href="/cart">Return to cart</Link></Button>
          </>
        }>
        <p>The following {noun} cannot be delivered to your delivery address PIN code ({pin}):</p>
        <ul aria-label={`Items that can’t be delivered to ${pin}`} className="mt-3 inline-block list-disc text-left font-medium text-foreground">
          {undeliverable.map((name) => <li key={name}>{name}</li>)}
        </ul>
        {other && <p className="mt-3">{other}</p>}
      </MessageState>
    );
  }
  if (blocker) {
    return (
      <MessageState icon={ShoppingCart} title={!hasItems ? "There’s nothing to review" : "Your cart needs attention"}
        actions={
          <>
            {hasItems && quote.status === "error" && <Button variant="outline" onClick={() => void refresh().catch(() => undefined)}>Try again</Button>}
            <Button asChild><Link href={!hasItems ? "/products" : "/cart"}>{!hasItems ? "Browse products" : "Return to cart"}</Link></Button>
          </>
        }>
        {blocker}
      </MessageState>
    );
  }
  if (!address || !isValidAddress(address)) {
    return (
      <MessageState icon={MapPin} title="Choose a delivery address first" actions={<Button asChild><Link href="/checkout/address">Choose an address</Link></Button>}>
        We need a complete delivery address before you can review your order.
      </MessageState>
    );
  }

  const summary = quoted?.summary ?? summarize(lines);

  const stop = (message: { error?: string; notice?: string }) => {
    placing.current = false;
    setBusy(false);
    setError(message.error ?? null);
    setNotice(message.notice ?? null);
  };

  const submit = async () => {
    if (placing.current) return; // a second click while the first is being handled does nothing
    placing.current = true;
    setBusy(true);
    setError(null);
    setNotice(null);
    // Price everything again. If anything differs from what is on screen, show the new quote and let
    // the customer review it: the order is placed only on a click made after seeing it.
    const shown = quote.quote;
    let fresh;
    try {
      fresh = await refresh();
    } catch (e) {
      return stop({ error: quoteErrorMessage(e) });
    }
    if (!fresh || !shown || quoteFingerprint(fresh) !== quoteFingerprint(shown)) {
      return stop({ notice: "Prices or stock changed since this page was opened. Check the updated items and total, then place your order again." });
    }
    if (!fresh.can_checkout) return stop({ error: fresh.blockers[0]?.message ?? "This order can’t be placed right now." });
    if (applyQuote(lines, items, fresh).lines.length !== lines.length) {
      return stop({ error: "Some items couldn’t be priced. Return to your cart and try again." });
    }
    return placeWithServer(fresh);
  };

  const placeWithServer = async (fresh: Quote) => {
    if (!quoteAddressId) return stop({ error: "Choose a delivery address from your account to place this order." });
    const version = fresh.pricing_version ?? "";
    if (attempt.current?.version !== version) attempt.current = { version, key: crypto.randomUUID() };
    const key = attempt.current.key;
    let order;
    try {
      order = await placeServerOrder(
        {
          items: toQuoteItems(items),
          address_id: quoteAddressId,
          pricing_version: version,
          expected: { total: fresh.total, lines: fresh.lines.map((line) => ({ item_index: line.item_index, unit_price: line.unit_price })) },
        },
        key,
      );
    } catch (e) {
      if (e instanceof ApiError && (e.code === "quote_changed" || e.code === "checkout_blocked")) {
        // Show the store's current prices and stock; the customer reviews them and clicks again.
        void refresh().catch(() => undefined);
        return e.code === "quote_changed"
          ? stop({ notice: "Prices or stock changed since this page was opened. Check the updated items and total, then place your order again." })
          : stop({ error: e.message });
      }
      if (e instanceof ApiError && (e.code === "network_error" || e.code === "timeout")) {
        // The order may have been placed: trying again with the same key can't place it twice.
        return stop({ error: "We couldn’t confirm your order because the connection dropped. Try again: you won’t be charged or sent the order twice." });
      }
      if (e instanceof ApiError && e.code === "profile_incomplete") {
        // Orders need a full name and both a verified mobile number and email (My Profile adds them).
        return stop({ error: `${e.message} Go to My Profile (/account/profile) to add it, then place your order.` });
      }
      if (e instanceof ApiError && e.code === "session_expired") return stop({ error: "Your session has ended. Please sign in again." });
      if (e instanceof ApiError && e.code === "address_not_found") return stop({ error: "That address wasn’t found. Choose another delivery address." });
      return stop({ error: "Your order couldn’t be placed right now. Please try again." });
    }
    attempt.current = null;
    if (!isBuyNow) removeItems(lines.map((line) => line.key));
    finish();
    router.push(`/orders/${order.id}/confirmation`);
  };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
      <div className="space-y-6">
        <section aria-labelledby="review-address-title" className="surface-card rounded-3xl p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <h2 id="review-address-title" className="font-heading text-lg font-semibold">Delivery address</h2>
            <Button asChild variant="outline"><Link href="/checkout/address">Edit address</Link></Button>
          </div>
          <p className="mt-3 font-medium">
            {address.full_name}
            <span className="ml-2 rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground">{addressTypeLabels[address.type]}</span>
          </p>
          <p className="mt-1 text-sm text-muted-foreground">{formatAddressLine(address)}</p>
          <p className="text-sm text-muted-foreground">Mobile {address.mobile}</p>
        </section>

        <section aria-labelledby="review-items-title" className="surface-card rounded-3xl p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <h2 id="review-items-title" className="font-heading text-lg font-semibold">Items</h2>
            {!isBuyNow && <Button asChild variant="outline"><Link href="/cart">Return to cart</Link></Button>}
          </div>
          {isBuyNow && <p className="mt-1 text-sm text-muted-foreground">Buy now: only this item is ordered. Your cart stays as it is.</p>}
          <ItemList
            label="Items in this order"
            items={shownLines.map(({ key, product, selection, quantity, unit_price, line_total }) => ({
              key, product_id: product.id, name: product.name, unit: selection.description,
              image: product.images[0] ?? { src: "", alt: "" }, unit_price, quantity, line_total,
            }))}
          />
        </section>
      </div>

      <OrderSummary subtotal={summary.subtotal} itemCount={summary.count} charges={summary.charges} total={summary.total}>
        {notice && <p role="alert" className="mt-4 rounded-2xl bg-secondary p-3 text-sm font-medium text-secondary-foreground">{notice}</p>}
        {!notice && quoted?.pricesChanged && (
          <p role="status" className="mt-4 rounded-2xl bg-secondary p-3 text-sm text-secondary-foreground">
            Prices were updated. The items and total shown are the store’s current prices.
          </p>
        )}
        {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}
        <Button className="mt-4 w-full" onClick={() => void submit()} loading={busy}>
          <PackageCheck aria-hidden="true" />
          {busy ? "Placing order…" : "Place order"}
        </Button>
        <p className="mt-3 text-xs text-muted-foreground">
          Cash on Delivery: pay in cash when your order arrives. You can ask to cancel an order until it is packed (status “Ready for Dispatch”).
        </p>
      </OrderSummary>
    </div>
  );
}
