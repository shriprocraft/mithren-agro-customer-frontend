import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BrandMark } from "@/components/layout/BrandMark";
import { Container } from "@/components/layout/Container";
import { policyLinks } from "@/components/policies/policy-links";
import { footerCredit } from "@/config/site";
import { shopHref } from "@/lib/browse";
import type { Category } from "@/types/catalog";

// Every link opens a page that exists (scope §8: no dead links). Contact Us and FAQs are sections of
// the Help & support page until dedicated contact channels exist.
const supportLinks = [
  { href: "/support#contact", label: "Contact Us" },
  { href: "/support", label: "Help & Support" },
  { href: "/support#faqs", label: "FAQs" },
  { href: "/account/orders", label: "My Orders" },
  { href: "/account/track", label: "Order Tracking" },
];

const opportunityLinks = [
  { href: "/agent-benefits", label: "Agent Benefits" },
  { href: "/investors", label: "Investor Opportunities" },
];

const linkClass =
  "inline-flex min-h-9 items-center text-foreground/80 underline-offset-4 transition-colors outline-none hover:text-brand hover:underline focus-visible:rounded focus-visible:ring-2 focus-visible:ring-ring";

function Column({ id, title, links }: { id: string; title: string; links: readonly { href: string; label: string }[] }) {
  return (
    <nav aria-labelledby={id} className="min-w-0">
      <h2 id={id} className="font-heading text-sm font-semibold text-foreground">{title}</h2>
      <ul className="mt-3 space-y-0.5 text-[0.8125rem]">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className={linkClass}>{link.label}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** How many categories go in "Shop" (after All products); the rest go in "More categories". */
const SHOP_COLUMN_CATEGORIES = 4;

// Brand and About on the left, then Shop and More categories (the category list split in two so neither
// column runs long), Customer support, Policies and Grow with us. Phones: the brand block, then two
// columns; tablets three; desktops one row. Then the centred bottom band: copyright and ownership, a short
// rule, and the "Crafted & Engineered by Shri Pro Craft" credit with its services line (text in
// footerCredit, the same wording as the Super Admin portal). The credit is the one link that leaves the
// site, so it opens in a new tab (noopener noreferrer) and says so.
/** The built-in About paragraph, used until the Super Admin saves one (Content > Storefront text). */
export const DEFAULT_FOOTER_ABOUT =
  "A marketplace connecting farms, fresh produce and communities: produce, pantry staples, farm supplies and women’s apparel from independent sellers, in one cart.";

export function SiteFooter({ categories, about }: { categories: Category[]; about?: string | null }) {
  const categoryLinks = categories.map((category) => ({ href: shopHref(category.slug), label: category.name }));
  const shopLinks = [{ href: "/products", label: "All products" }, ...categoryLinks.slice(0, SHOP_COLUMN_CATEGORIES)];
  const moreLinks = [...categoryLinks.slice(SHOP_COLUMN_CATEGORIES), { href: "/#combo-offers", label: "Combo offers" }];

  return (
    <footer className="mt-6 border-t border-border bg-card sm:mt-12">
      <Container className="grid grid-cols-2 gap-x-6 gap-y-8 py-10 sm:grid-cols-3 sm:py-12 lg:grid-cols-[1.35fr_repeat(5,minmax(0,1fr))] lg:gap-x-7">
        <div className="col-span-2 space-y-4 sm:col-span-3 lg:col-span-1 lg:pr-6">
          <BrandMark className="h-14" />
          <div>
            <h2 className="font-heading text-sm font-semibold text-foreground">About Mithren Agro</h2>
            <p className="mt-2 max-w-sm text-[0.8125rem] leading-relaxed text-muted-foreground">{about || DEFAULT_FOOTER_ABOUT}</p>
          </div>
          <Link href="/about" className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-primary/40 px-4 text-sm font-medium text-primary transition-colors outline-none hover:border-primary hover:bg-soft focus-visible:ring-2 focus-visible:ring-ring">
            About us
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
        <Column id="footer-shop" title="Shop" links={shopLinks} />
        <Column id="footer-more" title="More categories" links={moreLinks} />
        <Column id="footer-support" title="Customer support" links={supportLinks} />
        <Column id="footer-policies" title="Policies" links={policyLinks} />
        <div className="space-y-5">
          <Column id="footer-grow" title="Grow with us" links={opportunityLinks} />
          <p className="text-xs leading-relaxed text-muted-foreground">Seller registration for farmers, stores and brands will open here.</p>
        </div>
      </Container>
      <div className="border-t border-border bg-band px-4 py-7 text-center sm:py-8">
        <div className="mx-auto max-w-2xl space-y-1 text-[0.8125rem] leading-relaxed text-pretty text-secondary-foreground sm:text-sm">
          <p>{footerCredit.copyright}</p>
          <p>{footerCredit.ownership}</p>
        </div>
        <div aria-hidden="true" className="mx-auto my-4 h-px w-16 bg-border" />
        <div className="mx-auto max-w-2xl space-y-1">
          <p className="text-sm text-muted-foreground sm:text-[0.9375rem]">
            {footerCredit.craftedBy}{" "}
            <a
              href={footerCredit.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${footerCredit.developer} (opens in a new tab)`}
              className="rounded font-semibold text-foreground underline-offset-4 transition-colors outline-none hover:text-brand hover:underline focus-visible:ring-2 focus-visible:ring-ring"
            >
              {footerCredit.developer}
            </a>
          </p>
          <p className="text-xs tracking-wide text-pretty text-muted-foreground sm:text-[0.8125rem]">{footerCredit.services}</p>
        </div>
      </div>
    </footer>
  );
}
