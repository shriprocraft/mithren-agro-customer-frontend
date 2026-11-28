import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AddContact } from "@/components/account/AddContact";
import { ApiError } from "@/lib/api-client";
import type { ProfileService } from "@/services/profile";

const profile = { id: "c1", full_name: "Asha", email: "asha@example.com", phone: "+919876543210" };

function service(over: Partial<ProfileService> = {}): ProfileService {
  return {
    get: vi.fn(), updateName: vi.fn(),
    requestContact: vi.fn(async () => "challenge-1"),
    verifyContact: vi.fn(async () => ({ profile, merged: true })),
    ...over,
  };
}

describe("adding the other sign-in contact", () => {
  it("checks the number, sends a code and links it, reporting a merge", async () => {
    const svc = service();
    const onLinked = vi.fn();
    render(<AddContact channel="phone" service={svc} onLinked={onLinked} />);
    fireEvent.change(screen.getByLabelText(/Add your mobile number/), { target: { value: "12345" } });
    fireEvent.click(screen.getByRole("button", { name: "Send code" }));
    expect(screen.getByText("Enter a 10-digit Indian mobile number.")).toBeInTheDocument();
    expect(svc.requestContact).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText(/Add your mobile number/), { target: { value: "98765 43210" } });
    fireEvent.click(screen.getByRole("button", { name: "Send code" }));
    await waitFor(() => expect(svc.requestContact).toHaveBeenCalledWith("phone", "98765 43210"));
    fireEvent.change(await screen.findByLabelText(/Code sent to 98765 43210/), { target: { value: "123456" } });
    fireEvent.click(screen.getByRole("button", { name: "Verify" }));
    await waitFor(() => expect(onLinked).toHaveBeenCalledWith(profile, true));
    expect(svc.verifyContact).toHaveBeenCalledWith("phone", "challenge-1", "123456");
  });

  it("says an account already exists with that email, naming how it signs in", async () => {
    const svc = service({ verifyContact: vi.fn(async () => {
      throw new ApiError("account_already_exists", "An account already exists with this email address. Please sign in using that existing account.", 409, undefined,
        { channel: "email", sign_in_with: [{ method: "email", hint: "o***@example.com" }, { method: "google", hint: null }] });
    }) });
    const onSignInInstead = vi.fn();
    render(<AddContact channel="email" service={svc} onLinked={vi.fn()} onSignInInstead={onSignInInstead} />);
    fireEvent.change(screen.getByLabelText(/Add your email address/), { target: { value: "other@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: "Send code" }));
    fireEvent.change(await screen.findByLabelText(/Code sent to other@example.com/), { target: { value: "654321" } });
    fireEvent.click(screen.getByRole("button", { name: "Verify" }));
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("An account already exists with this email address. Please sign in using that existing account.");
    expect(alert).toHaveTextContent("email o***@example.com or Google");
    fireEvent.click(screen.getByRole("button", { name: "Sign in with that account" }));
    expect(onSignInInstead).toHaveBeenCalledWith(expect.objectContaining({ channel: "email" }));
  });
});

describe("the texted code on Complete Your Profile", () => {
  it("offers Resend code once the 30 s cooldown passes and sends a fresh code", async () => {
    const realNow = Date.now.bind(Date);
    try {
      const requestContact = vi.fn(async () => "challenge-1").mockResolvedValueOnce("challenge-1").mockResolvedValueOnce("challenge-2");
      const svc = service({ requestContact });
      render(<AddContact channel="phone" service={svc} onLinked={vi.fn()} />);
      fireEvent.change(screen.getByLabelText(/Add your mobile number/), { target: { value: "9876543210" } });
      fireEvent.click(screen.getByRole("button", { name: "Send code" }));
      expect(await screen.findByText("We texted a 6-digit code to your mobile number.")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /Resend code in \d+s/ })).toBeDisabled();
      // 31 s later (the countdown re-reads the clock every second).
      vi.spyOn(Date, "now").mockImplementation(() => realNow() + 31_000);
      fireEvent.click(await screen.findByRole("button", { name: "Resend code" }, { timeout: 4000 }));
      await waitFor(() => expect(requestContact).toHaveBeenCalledTimes(2));
      fireEvent.change(await screen.findByLabelText(/Code sent to/), { target: { value: "654321" } });
      fireEvent.click(screen.getByRole("button", { name: "Verify" }));
      await waitFor(() => expect(svc.verifyContact).toHaveBeenCalledWith("phone", "challenge-2", "654321"));
    } finally {
      vi.restoreAllMocks();
    }
  });

  it("explains in plain words when the text message can't be sent", async () => {
    const svc = service({ requestContact: vi.fn(async () => { throw new ApiError("auth_unavailable", "Sign-in is unavailable right now.", 503); }) });
    render(<AddContact channel="phone" service={svc} onLinked={vi.fn()} />);
    fireEvent.change(screen.getByLabelText(/Add your mobile number/), { target: { value: "9876543210" } });
    fireEvent.click(screen.getByRole("button", { name: "Send code" }));
    expect(await screen.findByText("The code couldn’t be sent to that number right now. Please try again shortly.")).toBeInTheDocument();
  });
});
