"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { CircleCheck, Loader2 } from "lucide-react";
import { TextField } from "@/components/account/TextField";
import { Button } from "@/components/ui/button";
import {
  agentApplicationService,
  MESSAGE_MAX,
  occupations,
  validateAgentApplication,
  type AgentApplication,
  type AgentApplicationService,
  type AgentFieldErrors,
} from "@/services/agent-applications";

// The Agent application on /agent-benefits. The backend emails it to the team; the applicant sees that it was submitted.
// Everything except the message is required. Every field is checked here and again on the server.

const EMPTY: AgentApplication = { name: "", phone: "", email: "", city: "", pincode: "", occupation: "", message: "", consent: false, website: "" };
const ORDER = ["name", "phone", "email", "occupation", "city", "pincode", "message", "consent"] as const;

const fieldClass =
  "w-full min-w-0 rounded-xl border border-input bg-background px-3 text-base text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring aria-invalid:border-destructive sm:text-sm";

/** `service` is for tests; it defaults to the configured backend. */
export function AgentApplicationForm({ service = agentApplicationService }: { service?: AgentApplicationService | null }) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState<AgentFieldErrors>({});
  const [message, setMessage] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const sentTitle = useRef<HTMLHeadingElement>(null);

  // The form has just been replaced: take the reader (and the screen) to the confirmation.
  useEffect(() => {
    if (sent) sentTitle.current?.focus();
  }, [sent]);

  const set = <K extends keyof AgentApplication>(field: K) => (value: AgentApplication[K]) => {
    setForm((f) => ({ ...f, [field]: value }));
    if (field !== "website") setErrors((e) => ({ ...e, [field]: undefined }));
  };

  const showErrors = (errs: AgentFieldErrors) => {
    setErrors(errs);
    const first = ORDER.find((f) => errs[f]);
    if (first) document.getElementById(`field-${first}`)?.focus();
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending) return;
    setMessage(null);
    const errs = validateAgentApplication(form);
    showErrors(errs);
    if (Object.keys(errs).length) return;
    if (!service) {
      setMessage("Applications can’t be sent right now. Please try again later.");
      return;
    }
    setSending(true);
    const result = await service.submit(form);
    setSending(false);
    if (result.ok) {
      setForm(EMPTY);
      setSent(true);
      return;
    }
    setMessage(result.message);
    if (result.fields) showErrors(result.fields);
  };

  if (sent) {
    return (
      <div role="status" className="surface-card grid justify-items-center gap-3 rounded-3xl p-8 text-center sm:p-12">
        <CircleCheck className="size-12 text-brand" aria-hidden="true" />
        <h3 ref={sentTitle} tabIndex={-1} className="scroll-mt-40 font-heading text-xl font-semibold outline-none">Application submitted</h3>
        <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
          Thank you. We’ve received your details, and someone from the Mithren Agro team will contact you.
        </p>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={onSubmit} aria-label="Agent application" className="surface-card relative grid grid-cols-1 gap-4 rounded-3xl p-5 sm:grid-cols-2 sm:p-8">
      <p className="text-sm text-muted-foreground sm:col-span-2">
        Fields marked <span aria-hidden="true" className="text-destructive">*</span><span className="sr-only">with an asterisk</span> are required.
      </p>
      <TextField name="name" label="Full name" required value={form.name} onChange={set("name")} error={errors.name} autoComplete="name" />
      <TextField name="phone" label="Mobile number" required type="tel" inputMode="tel" value={form.phone} onChange={set("phone")} error={errors.phone} autoComplete="tel-national" placeholder="10-digit mobile number" />
      <TextField name="email" label="Email" required type="email" inputMode="email" value={form.email} onChange={set("email")} error={errors.email} autoComplete="email" />
      <div className="grid content-start gap-1.5">
        <label htmlFor="field-occupation" className="text-sm font-medium">
          Occupation<span aria-hidden="true" className="ml-0.5 text-destructive">*</span>
        </label>
        <select
          id="field-occupation"
          name="occupation"
          value={form.occupation}
          onChange={(e) => set("occupation")(e.target.value)}
          aria-required="true"
          aria-invalid={errors.occupation ? true : undefined}
          aria-describedby={errors.occupation ? "field-occupation-error" : undefined}
          className={`h-11 ${fieldClass}`}
        >
          <option value="" disabled>Choose one</option>
          {occupations.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        {errors.occupation && <p id="field-occupation-error" className="text-xs text-destructive">{errors.occupation}</p>}
      </div>
      <TextField name="city" label="City or town" required value={form.city} onChange={set("city")} error={errors.city} autoComplete="address-level2" />
      <TextField name="pincode" label="Pincode" required inputMode="numeric" value={form.pincode} onChange={set("pincode")} error={errors.pincode} autoComplete="postal-code" />
      <div className="grid gap-1.5 sm:col-span-2">
        <label htmlFor="field-message" className="text-sm font-medium">
          Why would you like to be an Agent?<span className="font-normal text-muted-foreground"> (optional)</span>
        </label>
        <textarea
          id="field-message"
          name="message"
          rows={4}
          maxLength={MESSAGE_MAX}
          value={form.message}
          onChange={(e) => set("message")(e.target.value)}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={errors.message ? "field-message-error" : "field-message-hint"}
          className={`py-2.5 ${fieldClass}`}
        />
        {errors.message
          ? <p id="field-message-error" className="text-xs text-destructive">{errors.message}</p>
          : <p id="field-message-hint" className="text-xs text-muted-foreground">Tell us about any experience you have. Please don’t include Aadhaar, PAN or bank details.</p>}
      </div>
      <div className="grid gap-1.5 sm:col-span-2">
        <label htmlFor="field-consent" className="flex items-start gap-3 text-sm leading-relaxed">
          <input
            id="field-consent"
            name="consent"
            type="checkbox"
            checked={form.consent}
            onChange={(e) => set("consent")(e.target.checked)}
            aria-required="true"
            aria-invalid={errors.consent ? true : undefined}
            aria-describedby={errors.consent ? "field-consent-error" : undefined}
            className="mt-0.5 size-5 shrink-0 accent-primary outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          />
          <span>I’m 18 or older, and I agree that Mithren Agro may contact me about my application.<span aria-hidden="true" className="ml-0.5 text-destructive">*</span></span>
        </label>
        {errors.consent && <p id="field-consent-error" className="text-xs text-destructive">{errors.consent}</p>}
      </div>
      {/* Hidden from people and assistive tech; bots that fill it are ignored by the server. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="field-website">Website</label>
        <input id="field-website" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => set("website")(e.target.value)} />
      </div>
      {message && <p role="alert" className="rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive sm:col-span-2">{message}</p>}
      <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center">
        <Button type="submit" size="lg" disabled={sending} className="px-8">
          {sending && <Loader2 className="animate-spin" aria-hidden="true" />}
          {sending ? "Submitting…" : "Submit application"}
        </Button>
        <p className="text-xs text-muted-foreground">
          We use your details only for this application. See our{" "}
          <Link href="/privacy-policy" className="font-medium text-primary underline underline-offset-4 outline-none focus-visible:rounded focus-visible:ring-2 focus-visible:ring-ring">Privacy Policy</Link>.
        </p>
      </div>
    </form>
  );
}
