import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Sprout } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { InvestmentDomainGrid } from "@/components/opportunities/InvestmentDomainGrid";
import { OpportunityHero } from "@/components/opportunities/OpportunityHero";
import { SectionTitle } from "@/components/opportunities/SectionTitle";
import { Button } from "@/components/ui/button";
import { INVESTOR_SITE_URL } from "@/config/external-links";
import { getInvestmentDomains } from "@/services/investments";

export const metadata: Metadata = {
  title: "Investor Opportunities",
  description: "The six agricultural domains Mithren Agro works in, with their active and pilot locations. Investments are made on the Mithren Agro Investor Portal.",
};

// The six agricultural domains, each opening a details dialog (InvestmentDomainGrid). Investing happens on
// the Investor Portal (INVESTOR_SITE_URL), never on this site: no amounts, plans or investment actions
// here. The earlier journey is kept, unrouted, in app/_investor-journey; next.config.ts sends its old URLs here.
export default async function InvestorsPage() {
  const domains = await getInvestmentDomains();

  return (
    <main id="main-content" className="flex-1">
      <OpportunityHero
        breadcrumb="Investor Opportunities"
        title="Investor Opportunities"
        image={{ src: "/images/home/farm-essentials.jpg", alt: "Young green seedlings growing in rows of soil" }}
        actions={
          <Button asChild variant="outline" className="px-6">
            <Link href="/about">About Mithren Agro</Link>
          </Button>
        }
      >
        <p>Mithren Agro works across six agricultural domains. Open a domain to see what it involves and where it is active.</p>
      </OpportunityHero>

      <Container className="space-y-8 py-8 sm:space-y-10 sm:py-12">
        <section aria-labelledby="domains-title">
          <SectionTitle id="domains-title" eyebrow="Our domains">Six agricultural domains</SectionTitle>
          <InvestmentDomainGrid domains={domains} />
          <div className="mt-8 flex flex-col items-center gap-2 text-center">
            <Button asChild size="lg" className="px-8">
              <a href={INVESTOR_SITE_URL} target="_blank" rel="noopener noreferrer">
                Visit the Investor Portal
                <ArrowUpRight aria-hidden="true" />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </Button>
            <p className="text-xs text-muted-foreground">investor.mithrenagro.com</p>
          </div>
        </section>

        <p role="note" className="flex gap-3 rounded-3xl bg-soft p-5 text-sm leading-relaxed text-foreground/85 ring-1 ring-border sm:p-6">
          <Sprout className="mt-0.5 size-5 shrink-0 text-brand" aria-hidden="true" />
          Investments are made on the Mithren Agro Investor Portal, not on this site. Nothing on this page is an offer, and no return is promised.
        </p>
      </Container>
    </main>
  );
}
