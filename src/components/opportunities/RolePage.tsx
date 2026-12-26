import type { ReactNode } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CircleCheck,
  ClipboardList,
  FileText,
  Handshake,
  PackageCheck,
  UserCheck,
  type LucideIcon,
} from "lucide-react";
import { Container } from "@/components/layout/Container";
import { FaqList, type Faq } from "@/components/opportunities/FaqList";
import { OpportunityHero } from "@/components/opportunities/OpportunityHero";
import { ProvisionalNotice } from "@/components/opportunities/ProvisionalNotice";
import { SectionTitle } from "@/components/opportunities/SectionTitle";
import { Button } from "@/components/ui/button";
import { Heading } from "@/components/ui/typography";

// The layout shared by /seller-opportunities and /delivery-opportunities; each page passes its own copy.
// Benefits and responsibilities are proposals, not company policy: no earnings, salary, employment
// status, insurance, amount of work or eligibility is promised.

export interface RoleContent {
  /** Breadcrumb and page name, e.g. "Seller Opportunities". */
  page: string;
  /** The role, e.g. "Seller Agent". */
  name: string;
  Icon: LucideIcon;
  ResponsibilitiesIcon: LucideIcon;
  title: string;
  intro: string;
  summary: string;
  image: { src: string; alt: string };
  benefits: readonly string[];
  responsibilities: readonly string[];
  /** The site for this role: { label: "Seller Portal", href } from src/config/external-links.ts. */
  portal: { label: string; href: string };
  eligibility: string;
  applyStep: string;
  policies: readonly string[];
  faqs: readonly Faq[];
  ctaText: string;
  other: { href: string; question: string; label: string };
}

const onboarding = [
  "An introduction to the marketplace, its sellers and how orders flow.",
  "Platform policies, quality standards and verification procedures.",
  "How to use the agent tools for listings, assignments and status updates.",
  "The confirmed earnings, commission or payment terms for your role.",
];

const sharedFaqs: Faq[] = [
  { q: "How much will I earn?", a: "Earnings, commissions and payment terms have not been set. They will be confirmed during onboarding, and nothing on this page is a guarantee of income or of a minimum amount of work." },
  { q: "Am I employed by Mithren Agro as an agent?", a: "This page does not describe an employment relationship. The nature of the agent relationship will be defined in the official terms, which will be published before registration opens." },
  { q: "Who can become an agent?", a: "Eligibility and verification requirements will be announced. Meeting them will be required before onboarding." },
  { q: "Can I be both a Seller Agent and a Delivery Agent?", a: "That has not been decided. The official terms will say whether one person can hold both roles." },
  { q: "Are insurance or other benefits included?", a: "No such benefit is offered on this page. Any benefit that applies will be stated in the official terms." },
];

const onDark = "border-transparent bg-card text-primary hover:bg-soft";

/** `apply`: another way in besides the portal (the Delivery Agent form), given the button classes for its place. */
export function RolePage({ role, apply }: { role: RoleContent; apply?: (className: string) => ReactNode }) {
  const { Icon, ResponsibilitiesIcon } = role;
  const steps: { Icon: LucideIcon; title: string; text: string }[] = [
    { Icon: ClipboardList, title: "Read about the role", text: `See what a ${role.name} does, and whether it suits you.` },
    { Icon: FileText, title: "Apply", text: role.applyStep },
    { Icon: UserCheck, title: "Verification", text: "Mithren Agro reviews eligibility and completes the verification steps it announces." },
    { Icon: BookOpen, title: "Onboarding", text: "Approved agents receive onboarding, the platform guidelines and the confirmed terms." },
  ];
  return (
    <main id="main-content" className="flex-1">
      <OpportunityHero
        breadcrumb={role.page}
        eyebrow={role.page}
        title={role.title}
        image={role.image}
        actions={
          <>
            <PortalButton {...role.portal} className="px-6" />
            {apply ? (
              apply("px-6")
            ) : (
              <Button asChild variant="outline" className="px-6">
                <Link href="#role">See benefits and responsibilities</Link>
              </Button>
            )}
          </>
        }
      >
        <p>{role.intro}</p>
      </OpportunityHero>

      <Container className="space-y-12 py-8 sm:space-y-16 sm:py-12">
        <ProvisionalNotice title="Proposed benefits — subject to final company policy">
          The benefits and responsibilities below are proposals, not confirmed terms. Earnings and payment terms will be confirmed during onboarding,
          eligibility and verification requirements will be announced, and final terms and conditions will be published before registration opens.
        </ProvisionalNotice>

        <section id="role" aria-labelledby="role-title" className="scroll-mt-6 lg:scroll-mt-36">
          <div className="flex items-center gap-4">
            <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground"><Icon className="size-7" aria-hidden="true" /></span>
            <div>
              <p className="text-xs font-semibold tracking-wide text-brand uppercase">Agent role</p>
              <Heading id="role-title" variant="h2" className="mt-0.5 lg:text-3xl">{role.name}</Heading>
            </div>
          </div>
          <p className="mt-3 max-w-2xl text-muted-foreground">{role.summary}</p>
          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <div className="surface-card rounded-3xl p-5 sm:p-6">
              <h3 className="flex flex-wrap items-center gap-2 font-heading text-base font-semibold">
                <PackageCheck className="size-5 text-brand" aria-hidden="true" />
                Proposed benefits
                <span className="rounded-full bg-highlight/40 px-2.5 py-0.5 text-xs font-medium text-foreground">Subject to final policy</span>
              </h3>
              <div className="mt-4"><CheckList items={role.benefits} /></div>
            </div>
            <div className="surface-card rounded-3xl p-5 sm:p-6">
              <h3 className="flex items-center gap-2 font-heading text-base font-semibold">
                <ResponsibilitiesIcon className="size-5 text-brand" aria-hidden="true" />
                Responsibilities
              </h3>
              <div className="mt-4"><CheckList items={role.responsibilities} Icon={ArrowRight} /></div>
            </div>
          </div>
          <p className="mt-5 text-sm text-muted-foreground">
            {role.other.question}{" "}
            <Link href={role.other.href} className="font-medium text-primary underline underline-offset-4 outline-none focus-visible:rounded focus-visible:ring-2 focus-visible:ring-ring">
              {role.other.label}
            </Link>
          </p>
        </section>

        <section aria-labelledby="eligibility-title" className="surface-card rounded-3xl p-5 sm:p-8">
          <SectionTitle id="eligibility-title" eyebrow="Eligibility">Who can apply</SectionTitle>
          <p className="mt-3 max-w-2xl text-muted-foreground">{role.eligibility}</p>
        </section>

        <section aria-labelledby="how-title">
          <SectionTitle id="how-title" eyebrow="How it works">From interest to onboarding</SectionTitle>
          <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map(({ Icon: StepIcon, title, text }, index) => (
              <li key={title} className="surface-card relative rounded-3xl p-5">
                <span className="flex items-center gap-3">
                  <span className="grid size-10 place-items-center rounded-full bg-primary font-heading text-sm font-semibold text-primary-foreground" aria-hidden="true">{index + 1}</span>
                  <StepIcon className="size-5 text-brand" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-heading text-base font-semibold"><span className="sr-only">Step {index + 1}: </span>{title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="onboarding-title" className="grid gap-6 rounded-3xl bg-soft p-5 ring-1 ring-border sm:p-8 lg:grid-cols-2 lg:gap-12">
          <div>
            <SectionTitle id="onboarding-title" eyebrow="Onboarding">What onboarding is planned to cover</SectionTitle>
            <p className="mt-3 text-muted-foreground">Onboarding resources are being prepared and may change before launch.</p>
          </div>
          <CheckList items={onboarding} />
        </section>

        <section aria-labelledby="policies-title">
          <SectionTitle id="policies-title" eyebrow="Official policies">Terms and policies</SectionTitle>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            These documents will be published here before registration opens. Until then, nothing on this page is a contractual commitment.
          </p>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {role.policies.map((policy) => (
              <li key={policy} className="flex items-center justify-between gap-3 rounded-2xl border border-dashed border-input/60 bg-card px-4 py-3.5 text-sm">
                <span className="flex items-center gap-3 font-medium"><FileText className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />{policy}</span>
                <span className="shrink-0 rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground">Not yet published</span>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="faq-title" className="max-w-3xl">
          <SectionTitle id="faq-title" eyebrow="FAQ">Questions about becoming a {role.name}</SectionTitle>
          <div className="mt-5"><FaqList faqs={[...role.faqs, ...sharedFaqs]} /></div>
        </section>

        <section aria-labelledby="cta-title" className="surface-primary relative overflow-hidden rounded-3xl p-6 sm:p-10">
          <Handshake className="absolute -right-6 -bottom-6 size-40 text-primary-foreground/10" aria-hidden="true" />
          <Heading id="cta-title" variant="h2" className="text-primary-foreground lg:text-3xl">Become a {role.name}</Heading>
          <p className="mt-2 max-w-xl text-sm text-primary-foreground/85 sm:text-base">{role.ctaText}</p>
          <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:flex-wrap">
            <PortalButton {...role.portal} variant="outline" className={onDark} />
            {apply?.(onDark)}
          </div>
        </section>
      </Container>
    </main>
  );
}

function PortalButton({ label, href, variant, className }: RoleContent["portal"] & { variant?: "outline"; className?: string }) {
  return (
    <Button asChild variant={variant} className={className}>
      <a href={href} target="_blank" rel="noopener noreferrer">
        Go to {label}
        <ArrowRight aria-hidden="true" />
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    </Button>
  );
}

function CheckList({ items, Icon = CircleCheck }: { items: readonly string[]; Icon?: LucideIcon }) {
  return (
    <ul className="grid gap-3">
      {items.map((item) => (
        <li key={item} className="flex gap-3 text-sm leading-relaxed">
          <Icon className="mt-0.5 size-4.5 shrink-0 text-primary" aria-hidden="true" />
          {item}
        </li>
      ))}
    </ul>
  );
}
