import { TriangleAlert } from "lucide-react";

// Shown at checkout with the delivery address: the items (fruits and vegetables) whose sellers don't deliver
// to its pincode. Everything else ships to any valid pincode in India.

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
