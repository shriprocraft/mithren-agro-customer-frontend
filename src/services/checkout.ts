import { readPincode } from "@/lib/pincode";
import { apiBaseUrl, apiEndpoints } from "@/config/api";
import { createApiClient, type ApiClient } from "@/lib/api-client";
import type { Quote, QuoteItemInput } from "@/types/checkout";

// Server prices for checkout (POST /checkout/quote): the only source of prices and totals at checkout.

export interface CheckoutQuoteService {
  /** Prices the items. An address id is sent only for an address in the customer's backend account; otherwise
   * `pincode` (the delivery address's, when known) or the browsing pincode decides what can be delivered. */
  quote(items: QuoteItemInput[], addressId?: string | null, pincode?: string | null): Promise<Quote>;
}

export function createHttpCheckoutQuotes(client: ApiClient): CheckoutQuoteService {
  return {
    quote: (items, addressId, pincode) => {
      // Without a saved address: the delivery address's pincode, else the browsing pincode, decides what fruit
      // and veg can be delivered.
      const deliverTo = pincode || readPincode();
      return client.request<Quote>(apiEndpoints.checkout.quote, {
        method: "POST",
        body: { items, ...(addressId ? { address_id: addressId } : deliverTo ? { pincode: deliverTo } : {}) },
        timeoutMs: 10_000,
      });
    },
  };
}

/** The quote service, or null when NEXT_PUBLIC_API_BASE_URL isn't set (checkout then shows an error). */
export const checkoutQuotes: CheckoutQuoteService | null =
  apiBaseUrl ? createHttpCheckoutQuotes(createApiClient(apiBaseUrl)) : null;
