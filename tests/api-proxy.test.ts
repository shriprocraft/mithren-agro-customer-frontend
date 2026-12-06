import { afterEach, describe, expect, it, vi } from "vitest";
import nextConfig, { apiProxyRewrites } from "../next.config";

describe("/api/v1 proxy to the backend (API_PROXY_TARGET)", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("forwards /api/v1 to the backend origin", () => {
    expect(apiProxyRewrites("https://5-223-83-231.sslip.io/")).toEqual([
      { source: "/api/v1/:path*", destination: "https://5-223-83-231.sslip.io/api/v1/:path*" },
    ]);
  });

  it("is off when unset", () => {
    expect(apiProxyRewrites(undefined)).toEqual([]);
    expect(apiProxyRewrites("  ")).toEqual([]);
  });

  it("refuses plain http (except localhost) and anything but an origin", () => {
    expect(() => apiProxyRewrites("http://5-223-83-231.sslip.io")).toThrow(/https origin/);
    expect(() => apiProxyRewrites("https://api.example.com/api/v1")).toThrow(/https origin/);
    expect(apiProxyRewrites("http://localhost:8000")[0]?.destination).toBe("http://localhost:8000/api/v1/:path*");
  });

  it("is what next.config uses", async () => {
    vi.stubEnv("API_PROXY_TARGET", "https://5-223-95-11.sslip.io");
    const rewrites = await (nextConfig.rewrites as () => Promise<unknown>)();
    expect(rewrites).toEqual([{ source: "/api/v1/:path*", destination: "https://5-223-95-11.sslip.io/api/v1/:path*" }]);
  });
});
