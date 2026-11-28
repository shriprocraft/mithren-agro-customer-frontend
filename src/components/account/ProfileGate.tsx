"use client";

import { useEffect } from "react";
import { useAuth } from "@/context/AuthContext";

// Right after any sign-in (Google, email or phone), an account missing its full name, verified phone or
// verified email is taken to Complete Your Profile and kept there until it is complete. Pages that help
// someone sign in, get support or read the policies stay open. It acts only on the API's explicit
// `profile_complete: false`, so a signed-out visitor is never redirected.
export const PROFILE_PAGE = "/account/complete-profile";
const OPEN = [/^\/account\/complete-profile/, /^\/login/, /^\/register/, /^\/support/, /^\/(privacy-policy|terms-and-conditions|cancellation-refund-policy|shipping-policy|return-policy)/];

export function ProfileGate() {
  const { status, session } = useAuth();
  const incomplete = status === "authenticated" && session?.customer.profile_complete === false;
  useEffect(() => {
    if (!incomplete) return;
    const { pathname, search } = window.location;
    if (OPEN.some((page) => page.test(pathname))) return;
    window.location.replace(`${PROFILE_PAGE}?next=${encodeURIComponent(pathname + search)}`);
  }, [incomplete]);
  return null;
}
