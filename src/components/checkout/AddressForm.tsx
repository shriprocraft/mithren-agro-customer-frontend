"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { indianStates } from "@/data/indian-states";
import { addressTypeLabels, emptyAddress, validateAddress, type AddressErrors } from "@/lib/address";
import { cn } from "@/lib/utils";
import { addressTypes, type AddressInput } from "@/types/order";

interface AddressFormProps {
  initial?: AddressInput;
  submitLabel: string;
  /** May return the fields the server refused; their messages are shown until the next edit. */
  onSubmit: (address: AddressInput) => void | Promise<AddressErrors | undefined>;
  onCancel?: () => void;
  /** Called as the PIN code is typed, so checkout can check delivery to it. */
  onPincodeChange?: (pincode: string) => void;
  /** Why the typed PIN code is refused (checked by the store while typing). The form can't be saved with it. */
  pincodeError?: string | null;
  /** Shown under the PIN code: e.g. the items that can't be delivered there. */
  pincodeNote?: ReactNode;
}

// Delivery address form. Errors appear after the first submit attempt (or once a field is left),
// are tied to their fields with aria-describedby, and focus moves to the first invalid field. Fields the
// server refuses on saving (a PIN code that doesn't exist) are marked the same way.
export function AddressForm({ initial = emptyAddress, submitLabel, onSubmit, onCancel, onPincodeChange, pincodeError, pincodeNote }: AddressFormProps) {
  const [values, setValues] = useState<AddressInput>(initial);
  const [touched, setTouched] = useState<Partial<Record<keyof AddressInput, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [refused, setRefused] = useState<AddressErrors>({});
  const errors = validateAddress(values);
  const badPincode = errors.pincode ? undefined : (pincodeError ?? undefined);
  if (badPincode) errors.pincode = badPincode;
  const visible = (field: keyof AddressInput) =>
    (submitted || touched[field] || (field === "pincode" && badPincode) ? errors[field] : undefined) ?? refused[field];
  const wrong = new Set([...Object.keys(errors), ...Object.keys(refused)]).size;

  const set = (field: keyof AddressInput) => (value: string) => {
    setRefused({});
    setValues((v) => ({ ...v, [field]: value }));
    if (field === "pincode") onPincodeChange?.(value.trim());
  };
  const blur = (field: keyof AddressInput) => () => setTouched((t) => ({ ...t, [field]: true }));

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const focusFirst = (found: AddressErrors) => form.querySelector<HTMLElement>(`[name="${Object.keys(found)[0]}"]`)?.focus();
    setSubmitted(true);
    if (Object.keys(errors).length > 0) return focusFirst(errors);
    const found = await onSubmit(values);
    if (!found) return;
    setRefused(found);
    focusFirst(found);
  };

  const field = (name: keyof AddressInput, label: string, props: { optional?: boolean; placeholder?: string; autoComplete?: string; inputMode?: "numeric" | "tel" | "text"; maxLength?: number; hint?: string; className?: string } = {}) => (
    <Field name={name} label={label} optional={props.optional} error={visible(name)} hint={props.hint} className={props.className}>
      {(describedBy) => (
        <input
          id={`address-${name}`}
          name={name}
          value={(values[name] as string | undefined) ?? ""}
          onChange={(e) => set(name)(e.target.value)}
          onBlur={blur(name)}
          autoComplete={props.autoComplete}
          placeholder={props.placeholder}
          inputMode={props.inputMode}
          maxLength={props.maxLength}
          aria-invalid={visible(name) ? true : undefined}
          aria-describedby={describedBy}
          aria-required={!props.optional}
          className={inputClass}
        />
      )}
    </Field>
  );

  return (
    <form noValidate onSubmit={(event) => void submit(event)} className="grid gap-4 sm:grid-cols-2">
      <p className="text-xs text-muted-foreground sm:col-span-2">
        Fields marked <span className="text-destructive">*</span> are required.
      </p>
      {submitted && wrong > 0 && (
        <p role="alert" className="text-sm text-destructive sm:col-span-2">
          Please fix the {wrong === 1 ? "highlighted field" : `${wrong} highlighted fields`} below.
        </p>
      )}
      {field("full_name", "Full name", { autoComplete: "name", placeholder: "Enter the recipient’s full name" })}
      {field("mobile", "Mobile number", { placeholder: "Enter a 10-digit mobile number", autoComplete: "tel-national", inputMode: "tel", maxLength: 15, hint: "10 digits, e.g. 98765 43210" })}
      {field("house", "House / flat / building", { autoComplete: "address-line1", placeholder: "e.g. Flat 4B, Green Residency" })}
      {field("street", "Street and locality", { autoComplete: "address-line2", placeholder: "e.g. 12th Main Road, Indiranagar" })}
      {field("landmark", "Landmark", { optional: true, placeholder: "e.g. Near the bus stop", className: "sm:col-span-2" })}
      {field("city", "City", { autoComplete: "address-level2", placeholder: "Enter your city" })}
      <Field name="state" label="State" error={visible("state")}>
        {(describedBy) => (
          <select
            id="address-state"
            name="state"
            value={values.state}
            onChange={(e) => set("state")(e.target.value)}
            onBlur={blur("state")}
            autoComplete="address-level1"
            aria-invalid={visible("state") ? true : undefined}
            aria-describedby={describedBy}
            aria-required
            className={inputClass}
          >
            <option value="">Choose a state</option>
            {indianStates.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        )}
      </Field>
      {field("pincode", "PIN code", { placeholder: "6-digit PIN code", autoComplete: "postal-code", inputMode: "numeric", maxLength: 6, hint: "We deliver to this PIN code, so check it’s right." })}
      {pincodeNote && <div className="sm:col-span-2">{pincodeNote}</div>}

      <fieldset className="sm:col-span-2">
        <legend className="text-sm font-medium">Address type</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {addressTypes.map((type) => (
            <label key={type} className={cn("inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 text-sm has-focus-visible:ring-2 has-focus-visible:ring-ring", values.type === type ? "border-primary bg-secondary font-medium text-secondary-foreground" : "border-input hover:bg-soft")}>
              <input type="radio" name="type" value={type} checked={values.type === type} onChange={() => set("type")(type)} className="size-4 accent-primary outline-none" />
              {addressTypeLabels[type]}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-wrap gap-3 sm:col-span-2">
        <Button type="submit">{submitLabel}</Button>
        {onCancel && <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>}
      </div>
    </form>
  );
}

const inputClass =
  "h-11 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring aria-invalid:border-destructive";

function Field({ name, label, optional, error, hint, className, children }: { name: string; label: string; optional?: boolean; error?: string; hint?: string; className?: string; children: (describedBy: string | undefined) => ReactNode }) {
  const ids = [hint && !error && `address-${name}-hint`, error && `address-${name}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div className={cn("grid gap-1.5", className)}>
      {/* The asterisk sits beside the label, not in it: assistive tech hears aria-required instead. */}
      <span className="flex gap-0.5 text-sm font-medium">
        <label htmlFor={`address-${name}`}>
          {label}
          {optional && <span className="font-normal text-muted-foreground"> (optional)</span>}
        </label>
        {!optional && <span aria-hidden="true" className="text-destructive">*</span>}
      </span>
      {children(ids)}
      {hint && !error && <p id={`address-${name}-hint`} className="text-xs text-muted-foreground">{hint}</p>}
      {error && <p id={`address-${name}-error`} className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
