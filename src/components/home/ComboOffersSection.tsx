import Link from "next/link";
import { ArrowRight, BadgePercent, MapPin, PackageOpen } from "lucide-react";
import { ComboCard } from "@/components/home/ComboCard";
import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/button";
import { Heading, Text } from "@/components/ui/typography";
import { shopHref } from "@/lib/browse";
import { comboItems } from "@/lib/combo-items";
import type { ComboAvailability, ComboOffer } from "@/services/site-content";
import type { Product } from "@/types/catalog";

interface ComboOffersSectionProps {
  /** The combo boxes on sale, from the catalogue (the backend decides what a box may hold). */
  boxes: Product[];
  /** The catalogue, for the pictures of what is in each box. */
  products: Product[];
  vendorNames: Record<string, string>;
  /** The Super Admin's special offer (Promotions > Combo offers), while it runs. */
  offer?: ComboOffer | null;
  /** Where the boxes are available, set in the same place. */
  availability?: ComboAvailability | null;
}

// The homepage's combo section, open on the page (no panel around it). Only real boxes from the catalogue,
// with the prices and products the Super Admin gave them; Add to cart puts the box in the cart. Without any it
// says so; nothing is made up. The special offer and the availability line show only with boxes to go with them.
export function ComboOffersSection({ boxes, products, vendorNames, offer, availability }: ComboOffersSectionProps) {
  const onSale = boxes.length > 0;
  const byId = new Map(products.map((product) => [product.id, product]));
  return (
    <section id="combo-offers" aria-labelledby="combo-offers-title" className="scroll-mt-4 py-8 sm:py-12 lg:scroll-mt-32">
      <Container>
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-[0.2em] text-brand uppercase">Select your combo</p>
          <Heading id="combo-offers-title" variant="h2" className="mt-1 text-2xl tracking-[0.08em] uppercase sm:text-3xl lg:text-4xl">
            Combo Offers
          </Heading>
          {onSale && (
            <Text variant="muted" className="mx-auto mt-2 max-w-xl">
              One price for everything in the box. Touch a combo to see all its products.
            </Text>
          )}
        </div>
        {onSale && offer && (
          <p className="surface-primary mx-auto mt-5 flex w-fit max-w-full items-center gap-3 rounded-2xl px-5 py-3 text-sm text-primary-foreground sm:text-base">
            <BadgePercent className="size-6 shrink-0" aria-hidden="true" />
            <span className="min-w-0 break-words">
              <strong className="font-semibold">{offer.headline}:</strong> Available for {offer.area}
              {offer.note && ` — ${offer.note}`}
            </span>
          </p>
        )}
        {onSale ? (
          <ul className="mx-auto mt-7 grid max-w-md gap-6 sm:mt-9 lg:max-w-none lg:grid-cols-3">
            {boxes.map((box) => (
              <li key={box.id}>
                <ComboCard bundle={box} items={comboItems(box, byId)} vendorName={vendorNames[box.vendor_id] ?? "Independent seller"} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="mx-auto mt-5 flex max-w-xl flex-col items-center gap-3 text-center">
            <PackageOpen className="size-8 text-brand" strokeWidth={1.5} aria-hidden="true" />
            <p className="text-sm text-muted-foreground sm:text-base">No combo packs are on sale yet. They’ll appear here as soon as they are.</p>
            <Button asChild variant="outline">
              <Link href={shopHref()}>Browse the shop<ArrowRight aria-hidden="true" /></Link>
            </Button>
          </div>
        )}
        {onSale && availability && (
          <p className="mt-7 flex items-center justify-center gap-2 text-center text-sm text-secondary-foreground sm:mt-9 sm:text-base">
            <MapPin className="size-5 shrink-0 text-brand" aria-hidden="true" />
            <span className="min-w-0 break-words">
              Available for <strong className="font-semibold">{availability.area}</strong>
              {availability.label && ` ${availability.label}`}
            </span>
          </p>
        )}
      </Container>
    </section>
  );
}
