import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CompleteProfileView } from "@/components/account/CompleteProfileView";
import { ProfileGate } from "@/components/account/ProfileGate";
import { AppProviders } from "@/context/AppProviders";
import { ApiError } from "@/lib/api-client";
import { unavailableAuthService } from "@/services/auth/unavailable";
import type { AuthenticatedCustomer, AuthService, AuthSession } from "@/types/auth";
import type { ProfileService } from "@/services/profile";

const router = vi.hoisted(() => ({ replace: vi.fn(), push: vi.fn() }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ ...router, refresh: vi.fn(), prefetch: vi.fn(), back: vi.fn() }),
  usePathname: () => "/account/complete-profile",
  useSearchParams: () => new URLSearchParams("next=/products"),
}));

const customer = (over: Partial<AuthenticatedCustomer>): AuthenticatedCustomer => {
  const base = { id: "c1", full_name: null, email: null, phone: null, ...over };
  const missing = (["full_name", "phone", "email"] as const).filter((k) => !base[k]);
  return { ...base, missing, profile_complete: missing.length === 0 };
};

/** An auth service whose session changes as the profile is completed. */
function auth(start: AuthenticatedCustomer) {
  let current: AuthSession = { source: "backend", customer: start };
  const service: AuthService = { ...unavailableAuthService, mode: "backend", getSession: async () => current, signOut: vi.fn(async () => undefined) };
  return { service, set: (c: AuthenticatedCustomer) => { current = { source: "backend", customer: c }; } };
}

function profiles(over: Partial<ProfileService> = {}): ProfileService {
  return { get: vi.fn(), updateName: vi.fn(async (name: string) => ({ id: "c1", full_name: name, email: null, phone: null })),
    requestContact: vi.fn(async () => "ch-1"), verifyContact: vi.fn(), ...over };
}

async function addContact(label: RegExp, value: string) {
  fireEvent.change(await screen.findByLabelText(label), { target: { value } });
  fireEvent.click(screen.getByRole("button", { name: "Send code" }));
  fireEvent.change(await screen.findByLabelText(/Code sent to/), { target: { value: "123456" } });
  await act(async () => fireEvent.click(screen.getByRole("button", { name: "Verify" })));
}

describe("Complete Your Profile, right after sign-in", () => {
  beforeEach(() => { router.replace.mockReset(); router.push.mockReset(); });

  it.each([
    ["Google", customer({ email: "asha@gmail.com" })],
    ["email", customer({ email: "asha@example.com" })],
  ])("after %s sign-in asks for the name and a verified phone, then maps the phone to the account", async (_, start) => {
    const { service, set } = auth(start);
    const svc = profiles({
      verifyContact: vi.fn(async () => {
        set(customer({ ...start, full_name: "Asha Rao", phone: "+919876543210" }));
        return { profile: { id: "c1", full_name: "Asha Rao", email: start.email, phone: "+919876543210" }, merged: false };
      }),
    });
    render(<AppProviders authService={service}><CompleteProfileView service={svc} /></AppProviders>);
    expect(await screen.findByRole("heading", { name: "Complete Your Profile" })).toBeInTheDocument();
    expect(screen.getByLabelText("Full name")).toBeInTheDocument();
    await addContact(/Add your mobile number/, "9876543210");
    expect(svc.verifyContact).toHaveBeenCalledWith("phone", "ch-1", "123456");
    await waitFor(() => expect(router.replace).toHaveBeenCalledWith("/products"));
  });

  it("after phone sign-in asks for a verified email, which is mapped to the phone account", async () => {
    const { service, set } = auth(customer({ phone: "+919876543210", full_name: "Asha Rao" }));
    const svc = profiles({
      verifyContact: vi.fn(async () => {
        set(customer({ phone: "+919876543210", full_name: "Asha Rao", email: "asha@example.com" }));
        return { profile: { id: "c1", full_name: "Asha Rao", email: "asha@example.com", phone: "+919876543210" }, merged: false };
      }),
    });
    render(<AppProviders authService={service}><CompleteProfileView service={svc} /></AppProviders>);
    expect(await screen.findByText(/Add your full name and email address/)).toBeInTheDocument();
    expect(screen.queryByLabelText("Full name")).toBeNull(); // the name is already there
    await addContact(/Add your email address/, "asha@example.com");
    expect(svc.verifyContact).toHaveBeenCalledWith("email", "ch-1", "123456");
    await waitFor(() => expect(router.replace).toHaveBeenCalledWith("/products"));
  });

  it("says an account already exists with that phone and offers to sign in with it", async () => {
    const { service } = auth(customer({ email: "new@example.com" }));
    const svc = profiles({
      verifyContact: vi.fn(async () => {
        throw new ApiError("account_already_exists", "An account already exists with this phone number. Please sign in using that existing account.", 409, undefined,
          { channel: "phone", sign_in_with: [{ method: "phone", hint: "+91 ******3210" }, { method: "email", hint: "r***@example.com" }] });
      }),
    });
    render(<AppProviders authService={service}><CompleteProfileView service={svc} /></AppProviders>);
    await addContact(/Add your mobile number/, "9876543210");
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("An account already exists with this phone number. Please sign in using that existing account.");
    expect(alert).toHaveTextContent("mobile number +91 ******3210 or email r***@example.com");
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Sign in with that account" })));
    expect(service.signOut).toHaveBeenCalled();
    expect(router.push).toHaveBeenCalledWith("/login?next=%2Fproducts&method=phone");
  });

  it("while SMS codes are off, saves the mobile number with Save & Continue and goes back to the shop", async () => {
    const start = { ...customer({ email: "asha@gmail.com", full_name: "Asha Rao" }), phone_codes: false };
    const { service, set } = auth(start);
    const svc = profiles({
      savePhone: vi.fn(async (phone: string) => {
        set({ ...customer({ ...start, phone: "+919876543210" }), phone_verified: false, phone_codes: false });
        return { profile: { id: "c1", full_name: "Asha Rao", email: start.email, phone: "+91" + phone, phone_verified: false }, merged: false };
      }),
    });
    render(<AppProviders authService={service}><CompleteProfileView service={svc} /></AppProviders>);
    fireEvent.change(await screen.findByLabelText(/Add your mobile number/), { target: { value: "9876543210" } });
    expect(screen.queryByRole("button", { name: "Send code" })).toBeNull();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Save & Continue" })));
    expect(svc.savePhone).toHaveBeenCalledWith("9876543210");
    expect(svc.requestContact).not.toHaveBeenCalled();
    await waitFor(() => expect(router.replace).toHaveBeenCalledWith("/products"));
  });

  it("while SMS codes are off, a number on another account still says sign in with that account", async () => {
    const { service } = auth({ ...customer({ email: "new@gmail.com", full_name: "Asha Rao" }), phone_codes: false });
    const svc = profiles({
      savePhone: vi.fn(async () => {
        throw new ApiError("account_already_exists", "An account already exists with this phone number. Please sign in using that existing account.", 409, undefined,
          { channel: "phone", sign_in_with: [{ method: "phone", hint: "+91 ******3210" }, { method: "email", hint: null }] });
      }),
    });
    render(<AppProviders authService={service}><CompleteProfileView service={svc} /></AppProviders>);
    fireEvent.change(await screen.findByLabelText(/Add your mobile number/), { target: { value: "9876543210" } });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Save & Continue" })));
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("An account already exists with this phone number. Please sign in using that existing account.");
    expect(alert).toHaveTextContent("mobile number +91 ******3210 or email");
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Sign in with that account" })));
    expect(service.signOut).toHaveBeenCalled();
    expect(router.push).toHaveBeenCalledWith("/login?next=%2Fproducts&method=phone");
  });

  it("leaves a complete account alone: it goes straight back without asking again", async () => {
    const { service } = auth(customer({ full_name: "Asha Rao", email: "a@example.com", phone: "+919876543210" }));
    render(<AppProviders authService={service}><CompleteProfileView service={profiles()} /></AppProviders>);
    await waitFor(() => expect(router.replace).toHaveBeenCalledWith("/products"));
    expect(screen.queryByRole("heading", { name: "Complete Your Profile" })).toBeNull();
  });
});

describe("profile gate", () => {
  const replace = vi.fn();
  beforeEach(() => {
    replace.mockReset();
    vi.spyOn(window, "location", "get").mockReturnValue({ ...window.location, pathname: "/products", search: "?category=fruits", replace } as Location);
  });
  afterEach(() => vi.restoreAllMocks());

  it("takes an incomplete account to Complete Your Profile from any shopping page", async () => {
    const { service } = auth(customer({ email: "asha@example.com" }));
    render(<AppProviders authService={service}><ProfileGate /></AppProviders>);
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/account/complete-profile?next=%2Fproducts%3Fcategory%3Dfruits"));
  });

  it("never redirects a complete account or a signed-out visitor", async () => {
    const { service } = auth(customer({ full_name: "A", email: "a@example.com", phone: "+919876543210" }));
    render(<AppProviders authService={service}><ProfileGate /></AppProviders>);
    render(<AppProviders authService={unavailableAuthService}><ProfileGate /></AppProviders>);
    await new Promise((r) => setTimeout(r, 30));
    expect(replace).not.toHaveBeenCalled();
  });
});
