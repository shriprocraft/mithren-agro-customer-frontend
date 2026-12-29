import Image from "next/image";
import Link from "next/link";
import { BrandMark } from "@/components/layout/BrandMark";
import { Container } from "@/components/layout/Container";
import { SocialLinks } from "@/components/layout/SocialLinks";
import { policyLinks } from "@/components/policies/policy-links";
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
  "inline-flex min-h-9 items-center py-1 leading-snug text-foreground/80 underline-offset-4 transition-colors outline-none hover:text-brand hover:underline focus-visible:rounded focus-visible:ring-2 focus-visible:ring-ring";

function Column({ id, title, links }: { id: string; title: string; links: readonly { href: string; label: string }[] }) {
  return (
    <nav aria-labelledby={id} className="min-w-0">
      <h2 id={id} className="font-heading text-sm font-semibold text-foreground">{title}</h2>
      <ul className="mt-3 space-y-0.5 text-[0.8125rem]">
        {links.map((link) => (
          <li key={link.label}>
            <Link href={link.href} className={linkClass}>{link.label}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

// From sm: the logo at the far left, centred against the height of the columns, then Customer support and Policies,
// and the column of social icons at the far right. Phones: the logo on top, at the left, then the two link columns with the social
// icons at the right edge. Behind it all, the page's white turns pale mint and then into a misty paddy field
// (footer-paddy-field.webp, a drawing whose sky is the footer's own mint; phones show its open middle, without the palms). Across it runs the brand name as a watermark, which the
// centred bottom band overlaps: copyright and ownership, a short rule, and the "Crafted &
// Engineered by Shri Pro Craft" credit with its services line (text in footerCredit, the same wording as the Super
// Admin portal). Social icons and the credit leave the site, so they open in a new tab and say so.
export function SiteFooter({ whatsapp }: { whatsapp?: string | null }) {
  return (
    <footer className="relative isolate mt-6 overflow-hidden bg-linear-to-b from-background via-soft to-secondary sm:mt-12">
      <Image
        src="/images/home/footer-paddy-field.webp"
        alt=""
        width={2400}
        height={560}
        sizes="(min-width: 1024px) 100vw, 1024px"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-64 w-full object-cover object-[45%_bottom] [mask-image:linear-gradient(to_bottom,transparent,black_22%)] sm:h-auto"
      />
      <Container className="grid grid-cols-[1fr_1fr_auto] items-start gap-x-4 gap-y-8 py-10 sm:grid-cols-[auto_1fr_1fr_auto] sm:gap-x-8 sm:pt-12 sm:pb-6 lg:gap-x-20">
        <div className="col-span-3 flex sm:order-1 sm:col-span-1 sm:self-center">
          <BrandMark className="h-16 lg:h-20" />
        </div>
        <div className="contents sm:order-2 sm:block">
          <Column id="footer-support" title="Customer support" links={supportLinks} />
        </div>
        <div className="contents sm:order-3 sm:block">
          <Column id="footer-policies" title="Policies" links={policyLinks} />
        </div>
        <div className="contents sm:order-4 sm:block">
          <SocialLinks whatsapp={whatsapp} />
        </div>
      </Container>
      <div className="relative px-4 pb-7 text-center sm:pb-8">
        <div
          aria-hidden="true"
          className="-mx-4 bg-linear-to-b from-primary/30 from-20% to-primary/0 to-76% bg-clip-text font-heading text-[9.6vw] leading-[1.1] font-extrabold tracking-[0.03em] whitespace-nowrap text-transparent select-none"
        >
          MITHREN AGRO
        </div>
        <div className="relative mx-auto mt-1 max-w-2xl space-y-1 text-[0.8125rem] font-medium sm:-mt-[2.2vw] leading-relaxed text-pretty text-secondary-foreground sm:text-sm">
          <p>{footerCredit.copyright}</p>
          <p>{footerCredit.ownership}</p>
        </div>
        <div aria-hidden="true" className="mx-auto my-4 h-px w-16 bg-primary/40" />
        <div className="mx-auto max-w-2xl space-y-1">
          <p className="text-sm text-foreground/85 sm:text-[0.9375rem]">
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
          <p className="text-xs tracking-wide text-pretty text-foreground/85 sm:text-[0.8125rem]">{footerCredit.services}</p>
        </div>
      </div>
    </footer>
  );
}
