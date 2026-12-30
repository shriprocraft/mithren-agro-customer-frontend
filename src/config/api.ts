import { safeExternalUrl } from "@/config/external-links";

// The one place that knows the backend's address and route names. Components never build API URLs:
// they call a service (services/*), which calls these. Contracts: docs/BACKEND_CONTRACTS.md.

/** The customer backend's base URL without a trailing slash, or null until one exists. */
export function resolveApiBaseUrl(value: string | undefined): string | null {
  return safeExternalUrl(value)?.replace(/\/+$/, "") ?? null;
}

export const apiBaseUrl = resolveApiBaseUrl(process.env.NEXT_PUBLIC_API_BASE_URL);

export const apiEndpoints = {
  auth: {
    session: "/auth/session",
    signOut: "/auth/sign-out",
    phoneOtpRequest: "/auth/otp/phone/request",
    phoneOtpVerify: "/auth/otp/phone/verify",
    emailOtpRequest: "/auth/otp/email/request",
    emailOtpVerify: "/auth/otp/email/verify",
    googleStart: "/auth/google/start",
    googleLink: "/auth/google/link",
    googleLinkResend: "/auth/google/link/resend",
    googleLinkVerify: "/auth/google/link/verify",
  },
  geocoding: {
    reverse: "/geocoding/reverse",
  },
  customer: {
    profile: "/customer/profile",
    addresses: "/customer/addresses",
    address: (id: string) => `/customer/addresses/${encodeURIComponent(id)}`,
    defaultAddress: (id: string) => `/customer/addresses/${encodeURIComponent(id)}/default`,
  },
  catalog: {
    categories: "/catalog/categories",
    subcategories: "/catalog/subcategories",
    vendors: "/catalog/vendors",
    products: "/catalog/products",
    product: (id: string) => `/catalog/products/${encodeURIComponent(id)}`,
    related: (id: string) => `/catalog/products/${encodeURIComponent(id)}/related`,
    bundles: "/catalog/bundles",
  },
  checkout: {
    quote: "/checkout/quote",
  },
  cart: {
    list: "/customer/cart",
    item: (productId: string) => `/customer/cart/${encodeURIComponent(productId)}`,
    merge: "/customer/cart/merge",
  },
  wishlist: {
    list: "/customer/wishlist",
    item: (productId: string) => `/customer/wishlist/${encodeURIComponent(productId)}`,
    merge: "/customer/wishlist/merge",
  },
  reviews: {
    list: (productId: string) => `/products/${encodeURIComponent(productId)}/reviews`,
    mine: (productId: string) => `/products/${encodeURIComponent(productId)}/reviews/mine`,
  },
  orders: {
    list: "/customer/orders",
    order: (orderNumber: string) => `/customer/orders/${encodeURIComponent(orderNumber)}`,
    cancel: (orderNumber: string) => `/customer/orders/${encodeURIComponent(orderNumber)}/cancel`,
  },
  /** Delivery Partner applications, emailed to the Mithren Agro team by the backend. */
  deliveryApplications: "/delivery-applications",
  /** Agent applications (people who introduce investors), emailed the same way. */
  agentApplications: "/agent-applications",
} as const;
