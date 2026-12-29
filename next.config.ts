import type { NextConfig } from "next";

/** The /api/v1 proxy to the backend at `target` (an https origin, or http://localhost for testing). */
export function apiProxyRewrites(target: string | undefined) {
  const origin = target?.trim().replace(/\/+$/, "");
  if (!origin) return [];
  const url = new URL(origin);
  const local = url.hostname === "localhost" || url.hostname === "127.0.0.1";
  if ((url.protocol !== "https:" && !(local && url.protocol === "http:")) || url.pathname !== "/" || url.search) {
    throw new Error("API_PROXY_TARGET must be an https origin like https://api.example.com");
  }
  return [{ source: "/api/v1/:path*", destination: `${url.origin}/api/v1/:path*` }];
}

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // Seller uploads (product photos, store logos, banners) are hosted on Cloudinary. next/image only
  // optimises remote images from hosts listed here; anything else is refused with a 400.
  images: {
    remotePatterns: [{ protocol: "https", hostname: "res.cloudinary.com", pathname: "/**" }],
  },
  partialPrefetching: true,
  // Investing isn't available: the earlier plan and project pages (app/_investor-journey) are unrouted,
  // and their old URLs show the Coming Soon page. Temporary, so the URLs can return later.
  async redirects() {
    return [
      // One address for the storefront: www. First, so an old link gets there before any rule below; the path
      // and query string are kept. Build files (/_next) still answer here for pages opened before a deploy.
      // Plain mithrenagro.com is redirected by Vercel's domain settings.
      { source: "/:path((?!_next/).*)", has: [{ type: "host", value: "customer.mithrenagro.com" }], destination: "https://www.mithrenagro.com/:path", permanent: true },
      { source: "/investors/:path+", destination: "/investors", permanent: false },
      // The combined page, now one page each for sellers and delivery partners.
      { source: "/opportunities", destination: "/seller-opportunities", permanent: false },
      // The marketplace (with its search and category filter) lives at /products; /search?category=<slug>
      // and /search?q=… lead there with the same query string.
      { source: "/search", destination: "/products", permanent: false },
    ];
  },
  // API_PROXY_TARGET (server-only, e.g. https://5-223-83-231.sslip.io): the browser calls /api/v1 on this
  // site and Vercel forwards it to the backend, so the session cookie is first-party (SameSite=Lax works and
  // browsers that block third-party cookies still sign in). Set NEXT_PUBLIC_API_BASE_URL to this site's own
  // origin + /api/v1 to use it. Unset: no proxy (local development calls the backend directly).
  async rewrites() {
    return apiProxyRewrites(process.env.API_PROXY_TARGET);
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
