import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

// jsdom has no matchMedia; Framer Motion's reduced-motion detection needs it.
if (typeof window !== "undefined" && !window.matchMedia) {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: vi.fn((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

afterEach(() => {
  cleanup();
});

// Visitors choose a delivery pincode before browsing (context/DeliveryPincodeContext.tsx). Tests start as a
// visitor who already chose one; tests of the pincode dialog clear it.
const choosePincode = () => {
  if (typeof document !== "undefined") document.cookie = "mithren_pincode=600002; path=/";
};
afterEach(choosePincode);
choosePincode();
