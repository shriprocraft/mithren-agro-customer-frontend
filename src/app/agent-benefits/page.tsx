import type { Metadata } from "next";
import { ArrowDown, Compass, FileText, Handshake, HeartHandshake, MessagesSquare, ShieldCheck, Sprout, UserPlus, type LucideIcon } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { AgentApplicationForm } from "@/components/opportunities/AgentApplicationForm";
import { FaqList, type Faq } from "@/components/opportunities/FaqList";
import { OpportunityHero } from "@/components/opportunities/OpportunityHero";
import { ProvisionalNotice } from "@/components/opportunities/ProvisionalNotice";
import { SectionTitle } from "@/components/opportunities/SectionTitle";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Agent Benefits",
  description: "What it means to be a Mithren Agro Agent: introducing investors to the company’s agricultural work, and the support planned for you.",
};

// For Agents who introduce investors, and nobody else: sellers have /seller-opportunities and delivery partners /delivery-opportunities.
// No commission, return or legal status is stated, because none has been confirmed. The one button leads to
// the application form at the end of the page, which the backend emails to the team.

interface Point {
  Icon: LucideIcon;
  title: string;
  text: string;
}

const role: Point[] = [
  { Icon: UserPlus, title: "Introduce", text: "Tell people you know, who are interested in agriculture, about Mithren Agro and the six domains it works in." },
  { Icon: MessagesSquare, title: "Explain", text: "Share the company’s own published information, answer first questions and say plainly what isn’t decided yet." },
  { Icon: Handshake, title: "Connect", text: "Put interested people in touch with the Mithren Agro team. They review everything and decide for themselves on the Investor Portal." },
];

const benefits: Point[] = [
  { Icon: Sprout, title: "Work that supports farming", text: "Every introduction helps bring people closer to crop, dairy, fish, poultry, forestry and composting work." },
  { Icon: Compass, title: "A place to follow your introductions", text: "The Agent Portal is planned as one place to register the people you introduce and see where each one stands." },
  { Icon: FileText, title: "Material you can rely on", text: "Approved company information to share, so you never have to write your own claims." },
  { Icon: HeartHandshake, title: "A team behind you", text: "Mithren Agro answers the detailed questions and takes the conversation forward from there." },
  { Icon: MessagesSquare, title: "Clear terms before you start", text: "How agents are rewarded will be set out in the agent terms, for you to read before you agree to anything." },
  { Icon: ShieldCheck, title: "Room to build trust", text: "The people you introduce hear the same facts from you and from the company, with no pressure to decide." },
];

const promises = [
  "Never promise a return, a profit or a date. No return is guaranteed.",
  "Share only information published or approved by Mithren Agro.",
  "Don’t accept money or documents on anyone’s behalf.",
  "Tell people that you are a Mithren Agro Agent, and that agents may be rewarded.",
  "Encourage everyone to take independent advice before they invest.",
];

const faqs: Faq[] = [
  { q: "How do I apply?", a: "Fill in the form on this page. Someone from the Mithren Agro team will contact you." },
  { q: "What does an Agent do?", a: "An Agent introduces people who may want to invest in agriculture to Mithren Agro. The company then explains the opportunity, and each person decides for themselves." },
  { q: "How much will I earn?", a: "That hasn’t been confirmed, so no figure is given here. It will be in the agent terms. Nothing on this page is a promise of income." },
  { q: "Can I tell people what return they will get?", a: "No. Returns aren’t guaranteed, and an Agent should never suggest that they are." },
  { q: "Who can become an Agent?", a: "Eligibility and verification requirements will be announced with the agent terms." },
];

export default function AgentBenefitsPage() {
  return (
    <main id="main-content" className="flex-1">
      <OpportunityHero
        breadcrumb="Agent Benefits"
        eyebrow="Mithren Agro Agents"
        title="Bring investors closer to agriculture"
        image={{ src: "/images/investors/crop-production.jpg", alt: "Rows of crops growing in a field" }}
        actions={
          <Button asChild size="lg" className="px-8">
            <a href="#apply">
              Apply to become an Agent
              <ArrowDown aria-hidden="true" />
            </a>
          </Button>
        }
      >
        <p>Agents introduce people who want to invest in agriculture to Mithren Agro. You open the door with honest information; the company takes it from there.</p>
      </OpportunityHero>

      <Container className="space-y-12 py-8 sm:space-y-16 sm:py-12">
        <section aria-labelledby="role-title">
          <SectionTitle id="role-title" eyebrow="The role">What an Agent does</SectionTitle>
          <ol className="mt-6 grid gap-8 md:grid-cols-3 md:gap-10">
            {role.map(({ Icon, title, text }) => (
              <li key={title} className="border-t border-border pt-5">
                <Icon className="size-6 text-brand" strokeWidth={1.5} aria-hidden="true" />
                <h3 className="mt-3 font-heading text-lg font-semibold">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="benefits-title">
          <SectionTitle id="benefits-title" eyebrow="Benefits">Why become an Agent</SectionTitle>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {benefits.map(({ Icon, title, text }) => (
              <li key={title} className="surface-card rounded-3xl p-5 sm:p-6">
                <span className="grid size-11 place-items-center rounded-2xl bg-secondary text-primary"><Icon className="size-5" aria-hidden="true" /></span>
                <h3 className="mt-4 font-heading text-base font-semibold">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{text}</p>
              </li>
            ))}
          </ul>
          <ProvisionalNotice title="The agent programme is being prepared" className="mt-6">
            These benefits are planned, not confirmed terms. Rewards, eligibility and responsibilities will be set out in the official agent terms.
          </ProvisionalNotice>
        </section>

        <section aria-labelledby="promises-title" className="grid gap-6 rounded-3xl bg-soft p-5 ring-1 ring-border sm:p-8 lg:grid-cols-2 lg:gap-12">
          <div>
            <SectionTitle id="promises-title" eyebrow="Our standards">Honest introductions only</SectionTitle>
            <p className="mt-3 text-muted-foreground">People are trusting you with a serious decision. This is what we ask of every Agent.</p>
          </div>
          <ul className="grid gap-3">
            {promises.map((promise) => (
              <li key={promise} className="flex gap-3 text-sm leading-relaxed">
                <ShieldCheck className="mt-0.5 size-4.5 shrink-0 text-primary" aria-hidden="true" />
                {promise}
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="faq-title" className="max-w-3xl">
          <SectionTitle id="faq-title" eyebrow="FAQ">Questions about being an Agent</SectionTitle>
          <div className="mt-5"><FaqList faqs={faqs} /></div>
        </section>

        <section id="apply" aria-labelledby="apply-title" className="scroll-mt-6 lg:scroll-mt-36">
          <SectionTitle id="apply-title" eyebrow="Apply">Become a Mithren Agro Agent</SectionTitle>
          <p className="mt-3 mb-6 max-w-2xl text-muted-foreground">Interested? Leave your details and the Mithren Agro team will contact you.</p>
          <AgentApplicationForm />
        </section>
      </Container>
    </main>
  );
}
