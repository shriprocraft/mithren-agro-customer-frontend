"use client";

import { ArrowRight, ArrowUpRight, CircleCheck, MapPin } from "lucide-react";
import { DomainVisual } from "@/components/opportunities/InvestmentCards";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { INVESTOR_SITE_URL } from "@/config/external-links";
import type { InvestmentDomain } from "@/types/investment";

// The six agricultural domains on Investor Opportunities. Each card opens a dialog with the domain's
// overview, what the work involves, its active and pilot locations, and a link to the Investor Portal.

export function InvestmentDomainGrid({ domains }: { domains: InvestmentDomain[] }) {
  return (
    <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {domains.map((domain) => (
        <li key={domain.id}>
          <DomainDialog domain={domain} />
        </li>
      ))}
    </ul>
  );
}

function DomainDialog({ domain }: { domain: InvestmentDomain }) {
  const titleId = `domain-${domain.slug}-title`;
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          aria-labelledby={titleId}
          aria-haspopup="dialog"
          className="group surface-card flex h-full w-full flex-col rounded-3xl p-3 text-left outline-none transition-shadow hover:shadow-[var(--elevation-overlay)] focus-visible:ring-2 focus-visible:ring-ring sm:p-4"
        >
          <DomainVisual domain={domain} className="aspect-[16/9] w-full" />
          <h3 id={titleId} className="mt-3 px-1 font-heading text-base leading-snug font-semibold">{domain.name}</h3>
          <p className="mt-1 px-1 text-sm text-muted-foreground">{domain.summary}</p>
          <span className="mt-auto inline-flex items-center gap-1.5 px-1 pt-3 text-sm font-semibold text-primary group-hover:underline">
            View details
            <ArrowRight className="size-4" aria-hidden="true" />
          </span>
        </button>
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto p-5 sm:max-w-lg sm:p-6">
        <DialogHeader className="text-left">
          <DomainVisual domain={domain} className="aspect-[2/1] w-full" sizes="(min-width: 640px) 32rem, 100vw" />
          <DialogTitle className="mt-3 font-heading text-xl font-semibold">{domain.name}</DialogTitle>
          <DialogDescription className="text-sm leading-relaxed text-muted-foreground">{domain.overview ?? domain.summary}</DialogDescription>
        </DialogHeader>

        {domain.details?.length ? (
          <section aria-label="Details">
            <h4 className="text-xs font-semibold tracking-wide text-brand uppercase">What it involves</h4>
            <ul className="mt-2 grid gap-2">
              {domain.details.map((item) => (
                <li key={item} className="flex gap-2 text-sm text-foreground/85">
                  <CircleCheck className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {domain.locations?.length ? (
          <section aria-label="Active and pilot locations">
            <h4 className="text-xs font-semibold tracking-wide text-brand uppercase">Active and pilot locations</h4>
            <ul className="mt-2 flex flex-wrap gap-2">
              {domain.locations.map((place) => (
                <li key={place} className="inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
                  <MapPin className="size-3.5" aria-hidden="true" />
                  {place}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <Button asChild className="w-full sm:w-auto sm:self-start">
          <a href={INVESTOR_SITE_URL} target="_blank" rel="noopener noreferrer">
            Explore more
            <ArrowUpRight aria-hidden="true" />
            <span className="sr-only"> about {domain.name} on the Investor Portal (opens in a new tab)</span>
          </a>
        </Button>
      </DialogContent>
    </Dialog>
  );
}
