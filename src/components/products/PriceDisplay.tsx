import { cn } from "@/lib/utils";
import { formatPrice } from "@/lib/formatters";

interface PriceDisplayProps {
  price: number;
  discountedPrice?: number;
  /** Sizes are relative, so a text-* class here scales both prices. */
  className?: string;
  /** Shows "MRP inclusive of all taxes" under the price (product cards, product pages, combo boxes). */
  taxNote?: boolean;
}

// The selling price, the MRP struck through when it is higher, and (with `taxNote`) the legal tax label.
// Prices come from the catalogue as approved by the Super Admin.
export const TAX_NOTE = "MRP inclusive of all taxes";

export function PriceDisplay({ price, discountedPrice, className, taxNote = false }: PriceDisplayProps) {
  const onSale = discountedPrice !== undefined && discountedPrice < price;

  return (
    <p className={cn("flex flex-wrap items-baseline gap-x-1.5 text-[0.9375rem]", className)}>
      <span className="font-heading font-semibold text-foreground">
        <span className="sr-only">{onSale ? "Sale price " : "Price "}</span>
        {formatPrice(onSale ? discountedPrice : price)}
      </span>
      {onSale && (
        <span className="text-[0.8em] text-muted-foreground line-through">
          <span className="sr-only">MRP </span>
          {formatPrice(price)}
        </span>
      )}
      {taxNote && <span className="basis-full text-[0.6875rem] leading-tight font-normal text-muted-foreground">{TAX_NOTE}</span>}
    </p>
  );
}
