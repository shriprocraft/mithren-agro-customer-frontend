"use client";

import { useState, type FormEvent } from "react";
import { TextField } from "@/components/account/TextField";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api-client";
import type { AccountProfile, ProfileService } from "@/services/profile";

// Adds the customer's other sign-in contact (the mobile number when they signed in by email, or the email
// when they signed in by phone), verified with a one-time code. Afterwards both sign-in methods open this
// same account. An empty account already holding the contact is merged in; one with orders is refused.

type Channel = "phone" | "email";

const copy = {
  phone: { label: "Mobile number", placeholder: "10-digit mobile number", inputMode: "tel" as const, autoComplete: "tel-national",
    check: (v: string) => /^(?:\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}$/.test(v.trim()), invalid: "Enter a 10-digit Indian mobile number." },
  email: { label: "Email address", placeholder: "you@example.com", inputMode: "email" as const, autoComplete: "email",
    check: (v: string) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.trim()), invalid: "Enter a valid email address." },
};

export function AddContact({ channel, service, onLinked }: { channel: Channel; service: ProfileService; onLinked: (profile: AccountProfile, merged: boolean) => void }) {
  const c = copy[channel];
  const [value, setValue] = useState("");
  const [challenge, setChallenge] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const send = async (e: FormEvent) => {
    e.preventDefault();
    if (!c.check(value)) return setError(c.invalid);
    setBusy(true);
    setError(null);
    try {
      setChallenge(await service.requestContact(channel, value.trim()));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "The code couldn’t be sent. Try again.");
    } finally {
      setBusy(false);
    }
  };

  const verify = async (e: FormEvent) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(code.trim())) return setError("Enter the 6-digit code.");
    setBusy(true);
    setError(null);
    try {
      const linked = await service.verifyContact(channel, challenge!, code.trim());
      onLinked(linked.profile, linked.merged);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "The code couldn’t be checked. Try again.");
    } finally {
      setBusy(false);
    }
  };

  return challenge === null ? (
    <form noValidate onSubmit={(e) => void send(e)} className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
      <TextField name={`add-${channel}`} label={`Add your ${c.label.toLowerCase()}`} value={value} onChange={(v) => { setValue(v); setError(null); }}
        inputMode={c.inputMode} autoComplete={c.autoComplete} placeholder={c.placeholder} error={error ?? undefined} />
      <Button type="submit" disabled={busy}>{busy ? "Sending…" : "Send code"}</Button>
    </form>
  ) : (
    <form noValidate onSubmit={(e) => void verify(e)} className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
      <TextField name={`code-${channel}`} label={`Code sent to ${value.trim()}`} value={code} onChange={(v) => { setCode(v); setError(null); }}
        inputMode="numeric" autoComplete="one-time-code" placeholder="6-digit code" error={error ?? undefined} />
      <div className="flex gap-2">
        <Button type="submit" disabled={busy}>{busy ? "Checking…" : "Verify"}</Button>
        <Button type="button" variant="outline" onClick={() => { setChallenge(null); setCode(""); setError(null); }}>Change</Button>
      </div>
    </form>
  );
}
