"use client";

import { useState, type FormEvent } from "react";
import { CircleCheck, Loader2, Truck } from "lucide-react";
import { TextField } from "@/components/account/TextField";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import {
  deliveryApplicationService,
  validateDeliveryApplication,
  type DeliveryApplication,
  type DeliveryApplicationField,
  type DeliveryApplicationService,
  type FieldErrors,
} from "@/services/delivery-applications";

// "Apply as a Delivery Partner": a short form in a dialog. The backend emails it to the team; the applicant
// only sees a thank-you. Name, phone number, pincode and email are required (red asterisk); the address
// is optional. Every field is checked here and again on the server.

const EMPTY: DeliveryApplication = { name: "", phone: "", address: "", pincode: "", email: "", website: "" };
const ORDER: DeliveryApplicationField[] = ["name", "phone", "address", "pincode", "email"];

interface Props {
  className?: string;
  /** For tests; defaults to the configured backend. */
  service?: DeliveryApplicationService | null;
}

export function DeliveryApplicationDialog({ className, service = deliveryApplicationService }: Props) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<DeliveryApplication>(EMPTY);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const set = (field: keyof DeliveryApplication) => (value: string) => {
    setForm((f) => ({ ...f, [field]: value }));
    if (field !== "website") setErrors((e) => ({ ...e, [field]: undefined }));
  };

  const onOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next && sent) {
      // Start fresh next time once an application has gone through.
      setForm(EMPTY);
      setSent(false);
    }
    if (!next) {
      setErrors({});
      setMessage(null);
    }
  };

  const focusFirst = (errs: FieldErrors) => {
    const first = ORDER.find((f) => errs[f]);
    if (first) document.getElementById(`field-${first}`)?.focus();
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending) return;
    const errs = validateDeliveryApplication(form);
    setErrors(errs);
    setMessage(null);
    if (Object.keys(errs).length) {
      focusFirst(errs);
      return;
    }
    if (!service) {
      setMessage("Applications can’t be sent right now. Please try again later.");
      return;
    }
    setSending(true);
    const result = await service.submit(form);
    setSending(false);
    if (result.ok) {
      setSent(true);
      return;
    }
    setMessage(result.message);
    if (result.fields) {
      setErrors(result.fields);
      focusFirst(result.fields);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button type="button" variant="outline" className={className}>
          <Truck aria-hidden="true" />
          Apply as a Delivery Partner
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto p-5 sm:max-w-md sm:p-6">
        {sent ? (
          <div role="status" className="grid justify-items-center gap-3 py-4 text-center">
            <CircleCheck className="size-12 text-brand" aria-hidden="true" />
            <DialogTitle className="font-heading text-xl font-semibold">Thank you for applying</DialogTitle>
            <DialogDescription className="text-sm leading-relaxed text-muted-foreground">
              We’ve received your details. Someone from the Mithren Agro team will contact you shortly.
            </DialogDescription>
            <Button type="button" className="mt-2" onClick={() => onOpenChange(false)}>Done</Button>
          </div>
        ) : (
          <>
            <DialogHeader className="text-left">
              <DialogTitle className="font-heading text-xl font-semibold">Apply as a Delivery Partner</DialogTitle>
              <DialogDescription className="text-sm text-muted-foreground">
                Share your details and the Mithren Agro team will get in touch. Fields marked <span aria-hidden="true" className="text-destructive">*</span><span className="sr-only">with an asterisk</span> are required.
              </DialogDescription>
            </DialogHeader>
            <form noValidate onSubmit={onSubmit} className="grid gap-4" aria-label="Delivery Partner application">
              <TextField name="name" label="Name" required value={form.name} onChange={set("name")} error={errors.name} autoComplete="name" />
              <TextField name="phone" label="Phone number" required type="tel" inputMode="tel" value={form.phone} onChange={set("phone")} error={errors.phone} autoComplete="tel-national" placeholder="10-digit mobile number" />
              <TextField name="address" label="Address" optional value={form.address} onChange={set("address")} error={errors.address} autoComplete="street-address" />
              <TextField name="pincode" label="Pincode" required inputMode="numeric" value={form.pincode} onChange={set("pincode")} error={errors.pincode} autoComplete="postal-code" />
              <TextField name="email" label="Email" required type="email" inputMode="email" value={form.email} onChange={set("email")} error={errors.email} autoComplete="email" />
              {/* Hidden from people and assistive tech; bots that fill it are ignored by the server. */}
              <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                <label htmlFor="field-website">Website</label>
                <input id="field-website" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => set("website")(e.target.value)} />
              </div>
              {message && <p role="alert" className="rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive">{message}</p>}
              <Button type="submit" disabled={sending} className="w-full">
                {sending && <Loader2 className="animate-spin" aria-hidden="true" />}
                {sending ? "Sending…" : "Submit application"}
              </Button>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
