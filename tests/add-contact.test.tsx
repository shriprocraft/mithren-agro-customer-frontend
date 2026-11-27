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

  it("explains a contact that belongs to another account with orders", async () => {
    const svc = service({ verifyContact: vi.fn(async () => { throw new ApiError("contact_in_use", "This email belongs to another account that has orders. Contact our Support Team to combine the accounts.", 409); }) });
    render(<AddContact channel="email" service={svc} onLinked={vi.fn()} />);
    fireEvent.change(screen.getByLabelText(/Add your email address/), { target: { value: "other@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: "Send code" }));
    fireEvent.change(await screen.findByLabelText(/Code sent to other@example.com/), { target: { value: "654321" } });
    fireEvent.click(screen.getByRole("button", { name: "Verify" }));
    expect(await screen.findByText(/belongs to another account that has orders/)).toBeInTheDocument();
  });
});
