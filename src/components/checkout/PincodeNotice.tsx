import { MapPin, TriangleAlert } from "lucide-react";

// Shown at checkout when the delivery address's pincode decides what can be delivered: a note when it
// differs from the pincode the customer is browsing with ("Deliver to XXXXXX"), and the items (fruits and
// vegetables) that can't be delivered to the address pincode.

export function PincodeMismatchNotice({ addressPincode, browsingPincode }: { addressPincode: string; browsingPincode: string | null }) {
  if (!browsingPincode || browsingPincode === addressPincode) return null;
  return (
    <p role="status" className="flex items-start gap-2 rounded-2xl border border-border bg-secondary p-3 text-sm text-secondary-foreground">
      <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <span>
        Delivery address pincode ({addressPincode}) differs from your browsing pincode ({browsingPincode}). Item availability and
        delivery eligibility are verified against your delivery address pincode ({addressPincode}).
      </span>
    </p>
  );
}

export function UndeliverableItems({ addressPincode, names }: { addressPincode: string; names: string[] }) {
  if (names.length === 0) return null;
  return (
    <div role="alert" className="rounded-2xl border border-destructive/30 p-3 text-sm">
      <p className="flex items-start gap-2 font-medium text-destructive">
        <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        {names.length === 1 ? "This item can’t" : "These items can’t"} be delivered to {addressPincode}:
      </p>
      <ul className="mt-2 list-disc pl-10 text-foreground">
        {names.map((name) => <li key={name}>{name}</li>)}
      </ul>
      <p className="mt-2 text-muted-foreground">Choose another address, or remove {names.length === 1 ? "it" : "them"} from your cart to continue.</p>
    </div>
  );
}
