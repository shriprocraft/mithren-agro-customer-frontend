import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { BrandMark } from "@/components/layout/BrandMark";
import { Container } from "@/components/layout/Container";
import { SocialLinks } from "@/components/layout/SocialLinks";
import { policyLinks } from "@/components/policies/policy-links";
import { opportunityLinks, portalLinks } from "@/config/external-links";
import { footerCredit } from "@/config/site";

// Every link opens a page that exists (scope §8: no dead links). Contact Us and FAQs are sections of
// the Help & support page until dedicated contact channels exist.
const supportLinks = [
  { href: "/support#contact", label: "Contact us" },
  { href: "/support", label: "Help & support" },
  { href: "/support#faqs", label: "FAQs" },
  { href: "/account/orders", label: "My orders" },
  { href: "/account/track", label: "Track order" },
];

const linkClass =
  "inline-flex min-h-9 items-center text-foreground/80 underline-offset-4 transition-colors outline-none hover:text-brand hover:underline focus-visible:rounded focus-visible:ring-2 focus-visible:ring-ring";

function Column({ id, title, links }: { id: string; title: string; links: readonly { href: string; label: string }[] }) {
  return (
    <nav aria-labelledby={id} className="min-w-0">
      <h2 id={id} className="font-heading text-sm font-semibold text-foreground">{title}</h2>
      <ul className="mt-3 space-y-0.5 text-[0.8125rem]">
        {links.map((link) => (
          <li key={link.label}>
            {/^https?:/.test(link.href) ? (
              <a href={link.href} target="_blank" rel="noopener noreferrer" className={`${linkClass} gap-1`}>
                {link.label}
                <ArrowUpRight className="size-3.5 text-muted-foreground" aria-hidden="true" />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ) : (
              <Link href={link.href} className={linkClass}>{link.label}</Link>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}

// The logo and social icons, then Customer support, Policies, Portals (the sites where sellers, delivery
// partners, agents and investors sign in) and Opportunities (this site's pages about taking part). Phones: the
// brand block, then two columns; tablets four; from lg one row. Then the
// centred bottom band: copyright and ownership, a short rule, and the "Crafted & Engineered by Shri Pro Craft"
// credit with its services line (text in footerCredit, the same wording as the Super Admin portal). Portals,
// social icons and the credit leave the site, so they open in a new tab (noopener noreferrer) and say so.
export function SiteFooter({ whatsapp }: { whatsapp?: string | null }) {
  return (
    <footer className="mt-6 border-t border-border bg-card sm:mt-12">
      <Container className="grid grid-cols-2 gap-x-6 gap-y-8 py-10 sm:grid-cols-4 sm:py-12 lg:grid-cols-[1.5fr_repeat(4,minmax(0,1fr))] lg:gap-x-10">
        <div className="col-span-2 flex flex-wrap items-center justify-between gap-5 sm:col-span-4 lg:col-span-1 lg:flex-col lg:items-start lg:justify-start">
          <BrandMark className="h-14" />
          <SocialLinks whatsapp={whatsapp} />
        </div>
        <Column id="footer-support" title="Customer support" links={supportLinks} />
        <Column id="footer-policies" title="Policies" links={policyLinks} />
        <Column id="footer-portals" title="Portals" links={portalLinks} />
        <Column id="footer-opportunities" title="Opportunities" links={opportunityLinks} />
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
