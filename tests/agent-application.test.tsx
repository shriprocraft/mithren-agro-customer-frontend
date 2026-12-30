import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AgentApplicationForm } from "@/components/opportunities/AgentApplicationForm";
import { ApiError, type ApiClient } from "@/lib/api-client";
import { createAgentApplicationService, validateAgentApplication, type AgentApplicationService } from "@/services/agent-applications";

const GOOD = { name: "Priya Raman", phone: "98765 43210", email: "priya@example.com", city: "Salem", pincode: "636001", occupation: "farmer", message: "I know many growers.", consent: true, website: "" };
const EMPTY = { name: "", phone: "", email: "", city: "", pincode: "", occupation: "", message: "", consent: false, website: "" };

const show = (service: AgentApplicationService | null) => render(<AgentApplicationForm service={service} />);
const field = (name: string) => document.getElementById(`field-${name}`) as HTMLInputElement;
const fill = () => {
  for (const name of ["name", "phone", "email", "city", "pincode", "occupation", "message"] as const) fireEvent.change(field(name), { target: { value: GOOD[name] } });
  fireEvent.click(field("consent"));
};
const submit = () => act(async () => fireEvent.click(screen.getByRole("button", { name: "Submit application" })));

describe("agent application", () => {
  it("requires everything except the message", () => {
    expect(Object.keys(validateAgentApplication(EMPTY)).sort()).toEqual(["city", "consent", "email", "name", "occupation", "phone", "pincode"]);
    expect(validateAgentApplication(GOOD)).toEqual({});
    expect(validateAgentApplication({ ...GOOD, message: "" })).toEqual({});
    expect(validateAgentApplication({ ...GOOD, message: "x".repeat(1001) })).toHaveProperty("message");
  });

  it("posts the trimmed form, and never shows a server's internal error", async () => {
    const request = vi.fn().mockResolvedValueOnce({ status: "received" });
    const service = createAgentApplicationService({ request } as unknown as ApiClient);
    await expect(service.submit({ ...GOOD, city: " Salem " })).resolves.toEqual({ ok: true });
    expect(request).toHaveBeenCalledWith("/agent-applications", { method: "POST", body: GOOD });
    request.mockRejectedValueOnce(new ApiError("service_unavailable", "smtp details", 503));
    expect(JSON.stringify(await service.submit(GOOD))).not.toMatch(/smtp/);
  });

  it("shows the errors, moves to the first one and sends nothing", async () => {
    const send = vi.fn();
    show({ submit: send });
    await submit();
    expect(send).not.toHaveBeenCalled();
    for (const text of ["Enter your name", "Choose your occupation", "Enter your city or town", "Tick the box to continue"]) expect(screen.getByText(text)).toBeInTheDocument();
    expect(field("name")).toHaveFocus();
    fireEvent.change(field("name"), { target: { value: "Priya" } });
    expect(screen.queryByText("Enter your name")).toBeNull();
  });

  it("says it is submitted, in place of the form, and moves focus there", async () => {
    const send = vi.fn().mockResolvedValue({ ok: true });
    show({ submit: send });
    fill();
    await submit();
    expect(send).toHaveBeenCalledWith(GOOD);
    expect(screen.getByRole("heading", { name: "Application submitted" })).toHaveFocus();
    expect(screen.queryByRole("form")).toBeNull();
  });

  it("keeps what was typed when sending fails, and marks the server's field errors", async () => {
    show({ submit: vi.fn().mockResolvedValue({ ok: false, message: "Please check the highlighted details.", fields: { pincode: "Enter a valid 6-digit pincode" } }) });
    fill();
    await submit();
    expect(screen.getByRole("alert")).toHaveTextContent("highlighted details");
    expect(field("pincode")).toHaveFocus();
    expect(field("name")).toHaveValue(GOOD.name);
  });

  it("says so when no backend is configured", async () => {
    show(null);
    fill();
    await submit();
    expect(screen.getByRole("alert")).toHaveTextContent("can’t be sent right now");
  });
});
