"use client";

import { createContext, useCallback, useContext, useEffect, useId, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useAddressBook } from "@/context/AddressBookContext";
import { isPincode, readPincode, writePincode } from "@/lib/pincode";
import { cn } from "@/lib/utils";

// The delivery pincode every visitor must choose (lib/pincode.ts). Until one is set, a dialog asks for it
// and can't be dismissed; a signed-in customer's default address supplies it automatically. Changing it
// reloads the page, so the server reads the catalogue again for the new pincode.

interface DeliveryPincode {
  pincode: string | null;
  /** True once the browser's choice has been read (before that, pincode is unknown, not missing). */
  ready: boolean;
  setPincode: (pincode: string) => void;
  /** Opens the pincode dialog (the header switcher). */
  change: () => void;
}

const DeliveryPincodeContext = createContext<DeliveryPincode | null>(null);

export function DeliveryPincodeProvider({ children }: { children: ReactNode }) {
  const { addresses } = useAddressBook();
  const [pincode, setState] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);

  const setPincode = useCallback(
    (next: string) => {
      const changed = readPincode() !== next;
      writePincode(next);
      setState(next);
      setOpen(false);
      // The server reads the catalogue for the new pincode on the next request.
      if (changed) window.location.reload();
    },
    [],
  );

  // Read the browser's choice once, after hydration (cookies and storage don't exist on the server render).
  useEffect(() => {
    const saved = readPincode();
    queueMicrotask(() => {
      setState(saved);
      setReady(true);
    });
  }, []);

  // A signed-in customer with a saved address and no pincode yet: use the default address's pincode.
  const fromAddress = addresses.find((a) => (a as { is_default?: boolean }).is_default)?.pincode ?? addresses[0]?.pincode;
  useEffect(() => {
    if (ready && !pincode && isPincode(fromAddress)) queueMicrotask(() => setPincode(fromAddress));
  }, [ready, pincode, fromAddress, setPincode]);

  const value = useMemo(() => ({ pincode, ready, setPincode, change: () => setOpen(true) }), [pincode, ready, setPincode]);
  const required = ready && !pincode && !isPincode(fromAddress);

  return (
    <DeliveryPincodeContext.Provider value={value}>
      {children}
      <PincodeDialog open={required || open} required={required} current={pincode} onSave={setPincode} onClose={() => setOpen(false)} />
    </DeliveryPincodeContext.Provider>
  );
}

export function useDeliveryPincode(): DeliveryPincode {
  const context = useContext(DeliveryPincodeContext);
  if (!context) throw new Error("useDeliveryPincode must be used inside DeliveryPincodeProvider");
  return context;
}

function PincodeDialog({ open, required, current, onSave, onClose }: {
  open: boolean;
  required: boolean;
  current: string | null;
  onSave: (pincode: string) => void;
  onClose: () => void;
}) {
  const id = useId();
  const [draft, setDraft] = useState(current ?? "");
  const [error, setError] = useState<string | null>(null);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const value = draft.replace(/\s/g, "");
    if (!isPincode(value)) {
      setError("Enter a valid 6-digit pincode.");
      return;
    }
    setError(null);
    onSave(value);
  };
  return (
    <Dialog open={open} onOpenChange={(next) => !next && !required && onClose()}>
      <DialogContent
        showCloseButton={!required}
        onEscapeKeyDown={(e) => required && e.preventDefault()}
        onPointerDownOutside={(e) => required && e.preventDefault()}
        className="sm:max-w-md"
      >
        <DialogHeader>
          <DialogTitle>Where should we deliver?</DialogTitle>
          <DialogDescription>
            Enter your 6-digit delivery pincode. Fruits and vegetables come from local sellers who deliver to your pincode; other
            products are shipped to any pincode in India.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} noValidate className="grid gap-3">
          <label htmlFor={id} className="text-sm font-medium">
            Delivery pincode
          </label>
          <Input
            id={id}
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
              setError(null);
            }}
            inputMode="numeric"
            autoComplete="postal-code"
            maxLength={7}
            placeholder="e.g. 641010"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${id}-error` : undefined}
            autoFocus
          />
          {error && (
            <p id={`${id}-error`} className="text-sm text-destructive">
              {error}
            </p>
          )}
          <Button type="submit">Save pincode</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/** The header's "Deliver to 641010" switcher. */
export function DeliveryPincodeButton({ className }: { className?: string }) {
  const { pincode, ready, change } = useDeliveryPincode();
  return (
    <button
      type="button"
      onClick={change}
      className={cn("glass-chip flex h-11 min-w-0 items-center gap-2 rounded-full px-4 text-left text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring", className)}
      aria-label={pincode ? `Delivering to pincode ${pincode}. Change pincode` : "Choose your delivery pincode"}
    >
      <MapPin className="size-4 shrink-0 text-brand" aria-hidden="true" />
      <span className="min-w-0 truncate">
        <span className="text-muted-foreground">Deliver to </span>
        <span className="font-semibold">{pincode ?? (ready ? "choose pincode" : "…")}</span>
      </span>
    </button>
  );
}
