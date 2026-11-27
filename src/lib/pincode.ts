// The customer's delivery pincode. Every visitor (guest or signed in) chooses one: fruits and vegetables
// are shown and sold only from sellers delivering to it, and every other category ships by courier anywhere.
//
// It is kept in a cookie, so the server reads it when it fetches the catalogue (GET /catalog/*?pincode=),
// and in localStorage as a copy. Browser storage is untrusted: only a valid 6-digit pincode is accepted.

export const PINCODE_COOKIE = "mithren_pincode";
export const PINCODE_STORAGE_KEY = "mithren.delivery-pincode";
const ONE_YEAR = 60 * 60 * 24 * 365;

/** A 6-digit Indian pincode (it never starts with 0). */
export function isPincode(value: unknown): value is string {
  return typeof value === "string" && /^[1-9]\d{5}$/.test(value);
}

/** The pincode in a Cookie header or document.cookie string, if valid. */
export function pincodeFromCookie(cookie: string | undefined | null): string | null {
  if (!cookie) return null;
  for (const part of cookie.split(";")) {
    const [name, ...rest] = part.trim().split("=");
    if (name === PINCODE_COOKIE) {
      const value = decodeURIComponent(rest.join("="));
      return isPincode(value) ? value : null;
    }
  }
  return null;
}

/** The pincode this browser chose (cookie first, then localStorage). Client only. */
export function readPincode(): string | null {
  if (typeof document === "undefined") return null;
  const fromCookie = pincodeFromCookie(document.cookie);
  if (fromCookie) return fromCookie;
  try {
    const stored = window.localStorage.getItem(PINCODE_STORAGE_KEY);
    return isPincode(stored) ? stored : null;
  } catch {
    return null;
  }
}

/** Saves the pincode for the server (cookie) and this browser (localStorage). Client only. */
export function writePincode(pincode: string): void {
  if (!isPincode(pincode)) throw new Error("Not a 6-digit pincode");
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${PINCODE_COOKIE}=${pincode}; Path=/; Max-Age=${ONE_YEAR}; SameSite=Lax${secure}`;
  try {
    window.localStorage.setItem(PINCODE_STORAGE_KEY, pincode);
  } catch {
    // Storage blocked (private mode): the cookie is enough.
  }
}
