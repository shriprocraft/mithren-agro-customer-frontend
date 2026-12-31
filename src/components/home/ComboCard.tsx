"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AddToCartButton } from "@/components/products/AddToCartButton";
import { CatalogImage } from "@/components/products/CatalogImage";
import { StockBadge } from "@/components/products/StockBadge";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { quantityLimits } from "@/lib/cart";
import type { ComboItem } from "@/lib/combo-items";
import { effectivePrice, formatPrice } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import type { Product } from "@/types/catalog";

interface ComboCardProps {
  bundle: Product;
  items: ComboItem[];
  vendorName: string;
}

/** Products named on the tile itself; the rest are in the list it opens. */
const CHIPS = 5;

// One combo box as a picture tile: its photograph fades into the brand's deep green (#1B5E20), which carries the price, a few of
// the products and two actions. "View all" is stretched over the tile, so touching it anywhere lists every product;
// Add to cart sits above that and puts the whole box in the cart as one line. The struck-through price is what the
// same products cost bought one by one today (the API works it out), so it is never a made-up "was" price.
export function ComboCard({ bundle, items, vendorName }: ComboCardProps) {
  const image = bundle.images[0];
  const titleId = `combo-${bundle.id}`;
  const cart = { productId: bundle.id, productName: bundle.name, stockStatus: bundle.stock_status, limits: quantityLimits(bundle, bundle) };

  return (
    <Dialog>
      <article
        aria-labelledby={titleId}
        className={cn(
          "group/combo relative isolate flex h-full flex-col overflow-hidden rounded-[2rem] text-primary-foreground shadow-(--elevation-overlay)",
          // White behind the photograph, green behind the words, so neither shows as a line round the other's edge.
          image ? "bg-linear-to-b from-card from-50% to-primary-hover to-50%" : "bg-primary-hover",
        )}
      >
        {image && (
          <div className="relative -z-10 -mb-20 aspect-square">
            <div className="absolute inset-0 overflow-hidden">
              <CatalogImage
                image={image}
                alt=""
                sizes="(min-width: 1024px) 420px, (min-width: 480px) 448px, 100vw"
                className="transition-transform duration-500 group-hover/combo:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover/combo:scale-100"
              />
            </div>
            <div aria-hidden="true" className="absolute inset-x-0 -bottom-1 h-1/2 bg-linear-to-t from-primary-hover from-30% via-primary-hover/70 via-55% to-transparent" />
          </div>
        )}

        <div className={cn("flex items-start justify-between gap-2 p-4", image && "absolute inset-x-0 top-0")}>
          <h3 id={titleId} className="min-w-0 rounded-3xl glass-chip-solid px-4 py-2 font-heading text-sm leading-snug font-semibold text-foreground">
            {bundle.name}
          </h3>
          {bundle.badge && <span className="shrink-0 rounded-full bg-highlight px-3 py-2 text-xs font-semibold text-foreground">{bundle.badge}</span>}
        </div>

        <div className={cn("flex flex-1 flex-col px-5 pb-5", !image && "pt-1")}>
          <ComboPrice bundle={bundle} className="text-primary-foreground" mutedClassName="text-primary-foreground/85" />

          <p className="mt-4 text-sm font-semibold">What’s inside</p>
          <ul aria-label={`Some of what’s in ${bundle.name}`} className="mt-2 flex flex-wrap gap-2">
            {highlights(items).map((item) => (
              <li key={item.key} className="max-w-full truncate rounded-full border border-white/25 bg-white/15 px-3 py-1.5 text-xs font-medium">
                {item.name}
              </li>
            ))}
          </ul>

          <div className="mt-auto grid gap-2.5 pt-5">
            <DialogTrigger className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/40 bg-white/10 px-5 text-sm font-medium transition-colors outline-none after:absolute after:inset-0 hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-primary-foreground">
              {items.length === 1 ? "View the product" : `View all ${items.length} products`}
              <span className="sr-only"> in {bundle.name}</span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </DialogTrigger>
            <div className="relative z-10"><AddToCartButton {...cart} variant="outline" className="min-h-12 font-semibold" /></div>
          </div>
        </div>
      </article>

      <DialogContent className="flex max-h-[85dvh] flex-col gap-0 overflow-hidden p-0 sm:max-w-lg">
        <div className="border-b border-border p-5 pr-14">
          <DialogTitle className="text-lg leading-snug font-semibold">{bundle.name}</DialogTitle>
          <DialogDescription className="mt-1">
            {bundle.description ? `${bundle.description} ` : ""}You get everything listed here{image ? "; the photo is only an illustration" : ""}.
          </DialogDescription>
        </div>
        <ul aria-label={`Products in ${bundle.name}`} tabIndex={0} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 outline-none scrollbar-subtle focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset">
          {items.map((item) => <ItemRow key={item.key} item={item} />)}
        </ul>
        <div className="grid gap-3 border-t border-border bg-card p-5">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <ComboPrice bundle={bundle} className="text-foreground" mutedClassName="text-muted-foreground" />
            <StockBadge status={bundle.stock_status} available={bundle.available_stock} />
          </div>
          <AddToCartButton {...cart} />
          <p className="flex flex-wrap items-center justify-between gap-x-3 text-xs text-muted-foreground">
            Sold by {vendorName}
            <Link href={`/products/${bundle.id}`} className="inline-flex min-h-6 items-center font-medium text-primary underline-offset-4 hover:underline">
              Combo details
            </Link>
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/** A few products from across the box, not just its first ones, which are often all of a kind. */
function highlights(items: ComboItem[]): ComboItem[] {
  return items.length <= CHIPS ? items : Array.from({ length: CHIPS }, (_, i) => items[Math.floor((i * items.length) / CHIPS)]!);
}

function ComboPrice({ bundle, className, mutedClassName }: { bundle: Product; className: string; mutedClassName: string }) {
  const now = effectivePrice(bundle);
  const saving = bundle.price - now;
  return (
    <div>
      <p className={cn("flex flex-wrap items-baseline gap-x-2.5", className)}>
        <span className="font-heading text-3xl font-semibold tracking-tight">
          <span className="sr-only">Combo price </span>
          {formatPrice(now)}
        </span>
        {saving > 0 && (
          <s className={cn("text-lg", mutedClassName)}>
            <span className="sr-only">Bought one by one </span>
            {formatPrice(bundle.price)}
          </s>
        )}
      </p>
      {saving > 0 && <p className={cn("mt-0.5 text-xs", mutedClassName)}>Save {formatPrice(saving)} on buying these one by one</p>}
    </div>
  );
}

function ItemRow({ item }: { item: ComboItem }) {
  return (
    <li className="flex items-center gap-3 border-b border-border py-2.5 last:border-0">
      <span className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-muted">
        <CatalogImage image={item.image} alt="" sizes="48px" />
      </span>
      <span className="min-w-0 flex-1 text-sm font-medium break-words">
        {item.productId ? (
          <Link href={`/products/${item.productId}`} className="rounded-sm outline-none hover:text-primary hover:underline focus-visible:ring-2 focus-visible:ring-ring">
            {item.name}
          </Link>
        ) : item.name}
      </span>
      <span className="shrink-0 text-right text-sm text-muted-foreground">{item.amount}</span>
    </li>
  );
}
