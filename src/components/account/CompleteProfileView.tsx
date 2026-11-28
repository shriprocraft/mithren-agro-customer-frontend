"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CircleCheck, UserRoundCheck } from "lucide-react";
import { AddContact, type ExistingAccount } from "@/components/account/AddContact";
import { TextField } from "@/components/account/TextField";
import { LoadingState } from "@/components/checkout/PageState";
import { Button } from "@/components/ui/button";
import { Heading } from "@/components/ui/typography";
import { useAuth } from "@/context/AuthContext";
import { safeNextPath } from "@/lib/checkout-auth";
import { accountProfileService, type ProfileService } from "@/services/profile";

// Right after signing in, a customer whose account lacks a full name, a verified phone or a verified email
// completes it here before browsing on (ProfileGate keeps them on this page). Signed in by Google or email:
// they add their phone; signed in by phone: their email. Each is verified with a one-time code and added
// to this same account, so every sign-in method opens it. If the phone or email belongs to another account,
// they are told to sign in with that account instead.

export function CompleteProfileView({ service = accountProfileService }: { service?: ProfileService | null }) {
  const auth = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNextPath(params.get("next"), "/");
  const customer = auth.session?.customer;
  const [name, setName] = useState("");
  const [nameError, setNameError] = useState<string | null>(null);
  const [savingName, setSavingName] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const signedOut = auth.status === "anonymous" || (auth.status === "authenticated" && !service);
  const complete = auth.status === "authenticated" && customer?.profile_complete !== false;

  useEffect(() => {
    if (signedOut) router.replace(`/login?next=${encodeURIComponent("/account/complete-profile")}`);
    else if (complete) router.replace(next);
  }, [signedOut, complete, next, router]);

  if (auth.status === "loading") return <LoadingState label="Loading your account…" fullHeight />;
  if (!customer || !service) return <LoadingState label="Taking you to sign in…" />;
  if (complete) return <LoadingState label="Your profile is complete. Taking you back…" />;
  const missing = customer.missing ?? [];

  const saveName = async (e: FormEvent) => {
    e.preventDefault();
    const value = name.trim().replace(/\s+/g, " ");
    if (value.length < 2) return setNameError("Enter your full name.");
    setSavingName(true);
    setNameError(null);
    try {
      await service.updateName(value);
      await auth.refreshSession();
    } catch {
      setNameError("Your name couldn’t be saved. Try again.");
    } finally {
      setSavingName(false);
    }
  };

  const signInInstead = async (existing: ExistingAccount) => {
    // Leave this (new, incomplete) account and sign in with the one that already has the contact.
    await auth.signOut();
    const method = existing.sign_in_with.find((m) => m.method === existing.channel)?.method ?? existing.channel;
    router.push(`/login?next=${encodeURIComponent(next)}&method=${method}`);
  };

  const contact = missing.includes("phone") ? "phone" : missing.includes("email") ? "email" : null;
  return (
    <section aria-labelledby="complete-title" className="surface-card mx-auto max-w-xl rounded-3xl px-5 py-8 sm:px-8">
      <span className="grid size-12 place-items-center rounded-full bg-secondary text-brand">
        <UserRoundCheck className="size-6" aria-hidden="true" />
      </span>
      <Heading as="h1" id="complete-title" variant="h2" className="mt-4">Complete Your Profile</Heading>
      <p className="mt-2 text-sm text-muted-foreground">
        {contact === "phone" && customer.phone_codes === false
          ? "Add your full name and mobile number. We’ll use your mobile number for your orders and deliveries."
          : contact === "phone"
          ? "Add your full name and mobile number. Your mobile number is verified with a one-time code and linked to this account, so you can sign in with either."
          : contact === "email"
            ? "Add your full name and email address. Your email is verified with a one-time code and linked to this account, so you can sign in with either."
            : "Add your full name to finish setting up your account."}
      </p>
      {notice && (
        <p role="status" className="mt-4 flex items-center gap-2 rounded-2xl bg-secondary p-3 text-sm text-secondary-foreground">
          <CircleCheck className="size-4 shrink-0" aria-hidden="true" /> {notice}
        </p>
      )}

      <div className="mt-6 grid gap-6">
        {missing.includes("full_name") ? (
          <form noValidate onSubmit={(e) => void saveName(e)} className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
            <TextField name="full_name" label="Full name" autoComplete="name" placeholder="Enter your full name" value={name}
              onChange={(v) => { setName(v); setNameError(null); }} error={nameError ?? undefined} />
            <Button type="submit" disabled={savingName}>{savingName ? "Saving…" : "Save name"}</Button>
          </form>
        ) : (
          <p className="text-sm"><span className="text-muted-foreground">Full name: </span><span className="font-medium">{customer.full_name}</span></p>
        )}

        {contact && (
          <AddContact
            channel={contact}
            service={service}
            onLinked={async (_, merged) => {
              setNotice(merged ? "Added. Your other account was combined into this one." : contact === "phone" ? "Mobile number saved." : "Email added.");
              await auth.refreshSession();
            }}
            onSignInInstead={(existing) => void signInInstead(existing)}
            direct={contact === "phone" && customer.phone_codes === false}
          />
        )}
      </div>
    </section>
  );
}
