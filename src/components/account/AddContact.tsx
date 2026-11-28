"use client";

import { useEffect, useState, type FormEvent } from "react";
import { TextField } from "@/components/account/TextField";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api-client";
import type { AccountProfile, ProfileService } from "@/services/profile";

// Adds the customer's other sign-in contact (the mobile number when they signed in by email, or the email
// when they signed in by phone), verified with a one-time code. Afterwards both sign-in methods open this
// same account. An empty, incomplete account already holding the contact is merged in; any other account
// is refused with `account_already_exists`, and the customer is told to sign in with that account instead.
// While SMS codes are off (`direct`), the mobile number is saved without a code ("Save & Continue"); the
// same account-already-exists answer applies.

type Channel = "phone" | "email";

/** The API's wait before another code can be sent to the same number or email (OTP_RESEND_COOLDOWN_SECONDS). */
export const RESEND_AFTER_SECONDS = 30;

/** Plain words for a code that couldn't be sent. */
function sendError(err: unknown, channel: Channel): string {
  if (err instanceof ApiError) {
    if (err.code === "provider_not_configured") {
      return channel === "phone" ? "Codes by text message aren’t available right now. Please try again later." : "Codes by email aren’t available right now. Please try again later.";
    }
    if (err.code === "auth_unavailable") return `The code couldn’t be sent to that ${channel === "phone" ? "number" : "email"} right now. Please try again shortly.`;
    return err.message;
  }
  return "The code couldn’t be sent. Try again.";
}

/** The API's `account_already_exists`: how the account that already has this contact signs in (masked). */
export interface ExistingAccount {
  channel: Channel;
  message: string;
  sign_in_with: { method: "phone" | "email" | "google"; hint: string | null }[];
}

const METHOD_LABEL = { phone: "mobile number", email: "email", google: "Google" } as const;

const copy = {
  phone: { label: "Mobile number", placeholder: "10-digit mobile number", inputMode: "tel" as const, autoComplete: "tel-national",
    check: (v: string) => /^(?:\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}$/.test(v.trim()), invalid: "Enter a 10-digit Indian mobile number." },
  email: { label: "Email address", placeholder: "you@example.com", inputMode: "email" as const, autoComplete: "email",
    check: (v: string) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.trim()), invalid: "Enter a valid email address." },
};

export function AddContact({ channel, service, onLinked, onSignInInstead, direct = false }: {
  channel: Channel;
  service: ProfileService;
  /** Phone only, while SMS codes are off: save the number without a code. */
  direct?: boolean;
  onLinked: (profile: AccountProfile, merged: boolean) => void;
  /** Offered with the "account already exists" message: sign out of this account and sign in with that one. */
  onSignInInstead?: (existing: ExistingAccount) => void;
}) {
  const c = copy[channel];
  const [value, setValue] = useState("");
  const [challenge, setChallenge] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [existing, setExisting] = useState<ExistingAccount | null>(null);
  // Resend: a new code can be asked for once the API's cooldown has passed.
  const [resendAt, setResendAt] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const wait = Math.max(0, Math.ceil((resendAt - now) / 1000));
  useEffect(() => {
    if (challenge === null || wait === 0) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [challenge, wait]);
  const sent = (id: string) => {
    setChallenge(id);
    setCode("");
    setNow(Date.now());
    setResendAt(Date.now() + RESEND_AFTER_SECONDS * 1000);
  };

  const saveDirect = direct && channel === "phone" && service.savePhone ? service.savePhone : null;

  const conflict = (err: unknown) => {
    if (err instanceof ApiError && (err.code === "account_already_exists" || err.code === "contact_in_use")) {
      const details = (err.details ?? {}) as Partial<ExistingAccount>;
      setExisting({ channel, message: err.message, sign_in_with: details.sign_in_with ?? [] });
      return true;
    }
    return false;
  };

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!c.check(value)) return setError(c.invalid);
    setBusy(true);
    setError(null);
    try {
      const linked = await saveDirect!(value.trim());
      onLinked(linked.profile, linked.merged);
    } catch (err) {
      if (!conflict(err)) setError(err instanceof ApiError ? err.message : "Your mobile number couldn’t be saved. Try again.");
    } finally {
      setBusy(false);
    }
  };

  const send = async (e: FormEvent) => {
    e.preventDefault();
    if (!c.check(value)) return setError(c.invalid);
    setBusy(true);
    setError(null);
    try {
      sent(await service.requestContact(channel, value.trim()));
    } catch (err) {
      setError(sendError(err, channel));
    } finally {
      setBusy(false);
    }
  };

  const resend = async () => {
    setBusy(true);
    setError(null);
    try {
      sent(await service.requestContact(channel, value.trim()));
    } catch (err) {
      setError(sendError(err, channel));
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
      if (!conflict(err)) setError(err instanceof ApiError ? err.message : "The code couldn’t be checked. Try again.");
    } finally {
      setBusy(false);
    }
  };

  if (existing) {
    const what = channel === "phone" ? "phone number" : "email address";
    return (
      <div role="alert" className="grid gap-3 rounded-2xl border border-warning/40 bg-highlight/20 p-4 text-sm">
        <p className="font-semibold">An account already exists with this {what}. Please sign in using that existing account.</p>
        {existing.sign_in_with.length > 0 && (
          <p className="text-muted-foreground">
            That account signs in with {existing.sign_in_with.map((m) => (m.hint ? `${METHOD_LABEL[m.method]} ${m.hint}` : METHOD_LABEL[m.method])).join(" or ")}.
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          {onSignInInstead && <Button onClick={() => onSignInInstead(existing)}>Sign in with that account</Button>}
          <Button variant="outline" onClick={() => { setExisting(null); setChallenge(null); setCode(""); setValue(""); }}>Use a different {what}</Button>
        </div>
      </div>
    );
  }

  if (saveDirect) {
    return (
      <form noValidate onSubmit={(e) => void save(e)} className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
        <TextField name="add-phone" label="Add your mobile number" value={value} onChange={(v) => { setValue(v); setError(null); }}
          inputMode={c.inputMode} autoComplete={c.autoComplete} placeholder={c.placeholder} error={error ?? undefined} />
        <Button type="submit" disabled={busy}>{busy ? "Saving…" : "Save & Continue"}</Button>
      </form>
    );
  }

  return challenge === null ? (
    <form noValidate onSubmit={(e) => void send(e)} className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
      <TextField name={`add-${channel}`} label={`Add your ${c.label.toLowerCase()}`} value={value} onChange={(v) => { setValue(v); setError(null); }}
        inputMode={c.inputMode} autoComplete={c.autoComplete} placeholder={c.placeholder} error={error ?? undefined} />
      <Button type="submit" disabled={busy}>{busy ? "Sending…" : "Send code"}</Button>
    </form>
  ) : (
    <form noValidate onSubmit={(e) => void verify(e)} className="grid gap-3">
      <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
        <TextField name={`code-${channel}`} label={`Code sent to ${value.trim()}`} value={code} onChange={(v) => { setCode(v); setError(null); }}
          inputMode="numeric" autoComplete="one-time-code" placeholder="6-digit code" error={error ?? undefined} />
        <div className="flex gap-2">
          <Button type="submit" disabled={busy}>{busy ? "Checking…" : "Verify"}</Button>
          <Button type="button" variant="outline" onClick={() => { setChallenge(null); setCode(""); setError(null); }}>Change</Button>
        </div>
      </div>
      <p className="flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
        {channel === "phone" ? "We texted a 6-digit code to your mobile number." : "We emailed a 6-digit code to you."}
        <Button type="button" variant="ghost" className="h-auto px-1 py-0" disabled={busy || wait > 0} onClick={() => void resend()}>
          {wait > 0 ? `Resend code in ${wait}s` : "Resend code"}
        </Button>
      </p>
    </form>
  );
}
