import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CategoryImage } from "@/components/home/CategoryImage";
import { categoryPicture } from "@/lib/category-picture";
import { cn } from "@/lib/utils";
import type { ImageAsset } from "@/types/catalog";

interface CategoryCardProps {
  href: string;
  name: string;
  /** The Tamil name, shown under the name. */
  nameTa?: string;
  /** Set in the Super Admin Portal; without one the card is text only. */
  image?: ImageAsset;
  /** How many products are on sale in it; 0 says "Coming soon". */
  count?: number;
  className?: string;
  /** A visual copy (marquee loop): still clickable, but skipped by the keyboard and screen readers. */
  copy?: boolean;
}

// The tile of a category or subcategory: the Super Admin's picture when there is one, else the name and product
// count alone, centred. No icon, stock photo or placeholder ever stands in for a picture. The whole tile is one
// link with a visible focus ring; the lift on hover is dropped for reduced motion.
export function CategoryCard({ href, name, nameTa, image, count, className, copy }: CategoryCardProps) {
  const picture = categoryPicture(image);
  return (
    <Link
      href={href}
      {...(copy && { tabIndex: -1 })}
      className={cn(
        "group surface-card flex h-full flex-col overflow-hidden rounded-3xl text-center outline-none transition duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-[var(--elevation-overlay)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 motion-reduce:transition-none motion-reduce:hover:translate-y-0",
        className,
      )}
    >
      {picture && <CategoryImage picture={picture} sizes="(min-width: 640px) 240px, 50vw" />}
      <span className="flex min-h-28 flex-1 flex-col items-center justify-center gap-1 px-3 py-4 sm:px-4">
        <span className="font-heading text-[0.9375rem] leading-snug font-semibold text-balance text-foreground sm:text-base">{name}</span>
        {nameTa && <span lang="ta" className="text-xs leading-snug text-muted-foreground">{nameTa}</span>}
        {count !== undefined && <span className="sr-only">, </span>}
        {count !== undefined && (
          <span className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground">
            {count === 0 ? "Coming soon" : `${count} ${count === 1 ? "product" : "products"}`}
            <ArrowRight className="size-3.5 text-brand transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden="true" />
          </span>
        )}
      </span>
    </Link>
  );
}
