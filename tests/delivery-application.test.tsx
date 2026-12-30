import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DeliveryApplicationDialog } from "@/components/opportunities/DeliveryApplicationDialog";
import { ApiError, type ApiClient } from "@/lib/api-client";
import {
  createDeliveryApplicationService,
  normalisePhone,
  validateDeliveryApplication,
  type DeliveryApplicationService,
} from "@/services/delivery-applications";

const GOOD = { name: "Ravi Kumar", phone: "98765 43210", address: "12, Gandhi Road, RS Puram", pincode: "641002", email: "ravi@example.com" };

const fill = (values: Partial<typeof GOOD>) => {
  const labels: Record<keyof typeof GOOD, string> = { name: "Name", phone: "Phone number", address: "Address", pincode: "Pincode", email: "Email" };
  for (const [key, value] of Object.entries(values)) {
    fireEvent.change(screen.getByLabelText(new RegExp(`^${labels[key as keyof typeof GOOD]}`)), { target: { value } });
  }
};

const open = async (service: DeliveryApplicationService | null) => {
  render(<DeliveryApplicationDialog service={service} />);
  await act(async () => fireEvent.click(screen.getByRole("button", { name: /Apply as a Delivery Partner/ })));
  return screen.getByRole("dialog");
};

describe("delivery application validation", () => {
  it("requires name, phone, pincode and email; the address is optional but checked when given", () => {
    expect(Object.keys(validateDeliveryApplication({ name: "", phone: "", address: "", pincode: "", email: "" })).sort()).toEqual(
      ["email", "name", "phone", "pincode"],
    );
    expect(validateDeliveryApplication(GOOD)).toEqual({});
    expect(validateDeliveryApplication({ ...GOOD, address: "" })).toEqual({});
    expect(validateDeliveryApplication({ ...GOOD, address: "x" })).toEqual({ address: "Enter your full address" });
    expect(validateDeliveryApplication({ ...GOOD, phone: "12345", pincode: "012345", email: "ravi@" })).toEqual({
      phone: "Enter a valid 10-digit mobile number",
      pincode: "Enter a valid 6-digit pincode",
      email: "Enter a valid email address",
    });
  });

  it("accepts +91, 91 or 0 before a mobile number", () => {
    for (const value of ["+91 98765 43210", "919876543210", "09876543210", "98765-43210"]) expect(normalisePhone(value)).toBe("9876543210");
    expect(normalisePhone("5876543210")).toBeNull();
  });
});

describe("delivery application service", () => {
  it("posts the trimmed form and maps server field errors", async () => {
    const request = vi.fn().mockResolvedValueOnce({ status: "received" });
    const service = createDeliveryApplicationService({ request } as unknown as ApiClient);
    await expect(service.submit({ ...GOOD, name: "  Ravi Kumar " })).resolves.toEqual({ ok: true });
    expect(request).toHaveBeenCalledWith("/delivery-applications", { method: "POST", body: { ...GOOD, website: "" } });

    request.mockRejectedValueOnce(new ApiError("validation_error", "x", 422, undefined, { fields: { pincode: "Enter a valid 6-digit pincode" } }));
    await expect(service.submit(GOOD)).resolves.toEqual({ ok: false, message: "Please check the highlighted details.", fields: { pincode: "Enter a valid 6-digit pincode" } });

    request.mockRejectedValueOnce(new ApiError("service_unavailable", "smtp details", 503));
    const failed = await service.submit(GOOD);
    expect(failed.ok).toBe(false);
    expect(JSON.stringify(failed)).not.toMatch(/smtp/i);
  });
});

describe("Apply as a Delivery Partner dialog", () => {
  it("marks the four required fields with a red asterisk and the address as optional", async () => {
    const dialog = await open({ submit: vi.fn() });
    for (const name of ["name", "phone", "pincode", "email"]) {
      const input = dialog.querySelector(`#field-${name}`)!;
      expect(input).toHaveAttribute("aria-required", "true");
      const star = dialog.querySelector(`label[for="field-${name}"] .text-destructive`);
      expect(star?.textContent).toBe("*");
    }
    expect(dialog.querySelector('label[for="field-address"] .text-destructive')).toBeNull();
    expect(dialog.querySelector('label[for="field-address"]')).toHaveTextContent("Address (optional)");
  });

  it("shows errors for the empty required fields and sends nothing", async () => {
    const submit = vi.fn();
    const dialog = await open({ submit });
    await act(async () => fireEvent.click(within(dialog).getByRole("button", { name: "Submit application" })));
    expect(submit).not.toHaveBeenCalled();
    for (const message of ["Enter your name", "Enter your mobile number", "Enter your pincode", "Enter your email address"]) {
      expect(within(dialog).getByText(message)).toBeInTheDocument();
    }
    expect(within(dialog).queryByText("Enter your address")).toBeNull();
  });

  it("sends an application without an address", async () => {
    const submit = vi.fn().mockResolvedValue({ ok: true });
    const dialog = await open({ submit });
    fill({ ...GOOD, address: "" });
    await act(async () => fireEvent.click(within(dialog).getByRole("button", { name: "Submit application" })));
    expect(submit).toHaveBeenCalledWith(expect.objectContaining({ address: "" }));
    expect(screen.getByText(/Someone from the Mithren Agro team will contact you shortly/)).toBeInTheDocument();
  });

  it("thanks the applicant once the application is sent", async () => {
    const submit = vi.fn().mockResolvedValue({ ok: true });
    const dialog = await open({ submit });
    fill(GOOD);
    await act(async () => fireEvent.click(within(dialog).getByRole("button", { name: "Submit application" })));
    expect(submit).toHaveBeenCalledWith(expect.objectContaining(GOOD));
    expect(screen.getByText(/Someone from the Mithren Agro team will contact you shortly/)).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/mithrenagro@gmail\.com/);
  });

  it("shows the server's message when sending fails", async () => {
    const submit = vi.fn().mockResolvedValue({ ok: false, message: "We couldn’t send your application right now. Please try again in a moment." });
    const dialog = await open({ submit });
    fill(GOOD);
    await act(async () => fireEvent.click(within(dialog).getByRole("button", { name: "Submit application" })));
    expect(within(dialog).getByRole("alert")).toHaveTextContent("couldn’t send your application");
  });
});
