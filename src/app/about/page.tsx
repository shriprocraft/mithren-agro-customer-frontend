import { getSitePage, paragraphs } from "@/services/site-content";
import { Suspense } from "react";
import { PageLoading } from "@/components/layout/PageLoading";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, HeartHandshake, MessageCircle, Scale, Sprout, Target, type LucideIcon } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { OpportunityHero } from "@/components/opportunities/OpportunityHero";
import { ProvisionalNotice } from "@/components/opportunities/ProvisionalNotice";
import { SectionTitle } from "@/components/opportunities/SectionTitle";
import { completedProjects } from "@/config/completed-projects";

export const metadata: Metadata = {
  title: "About Us",
  description: "The story, mission and work of Mithren Agro: farming, food and the people we serve.",
};

// Who Mithren Agro is, not what it sells. No founding year, team size, farmer or customer counts,
// certifications or returns are stated, because none has been provided.
// PLACEHOLDER COPY: `builtInStory`, the mission and the promises below are drafts for the owner to confirm. The
// About Us page in the Super Admin Portal (Content > Site pages > about-us) replaces the introduction and story.

const builtInStory = [
  "Mithren Agro began with the land. Growing food, caring for animals and returning goodness to the soil taught us that good food depends on patient work long before it reaches a kitchen.",
  "From the fields we moved closer to the family table. We wanted people to buy everyday food from someone they can name and reach, and we wanted growers and sellers to be known for the work they do.",
  "Today we bring those two sides together: work on the land, and a store that serves homes. We are still learning, and we would rather grow steadily and keep our word than promise more than we can do.",
];

const promises: { Icon: LucideIcon; title: string; text: string }[] = [
  { Icon: MessageCircle, title: "A person to talk to", text: "When something isn’t right, write to our support team and tell us what happened." },
  { Icon: Scale, title: "Clear before you pay", text: "Pack sizes, prices and delivery charges are shown before you place an order." },
  { Icon: BadgeCheck, title: "Honest labels", text: "Organic and similar labels are shown only after the supporting documents are reviewed." },
  { Icon: HeartHandshake, title: "Respect for every seller", text: "The people behind the food are named, and treated as partners." },
];

async function AboutPageContent() {
  // The published text's first paragraph introduces the page; the rest are the story.
  const managed = await getSitePage("about-us");
  const [intro, ...managedStory] = managed ? paragraphs(managed.body) : [];
  const story = managedStory.length > 0 ? managedStory : builtInStory;

  return (
    <main id="main-content" className="flex-1">
      <OpportunityHero
        breadcrumb="About Us"
        eyebrow="Our story"
        title={managed?.title ?? "About Mithren Agro"}
        image={{ src: "/images/home/hero-slide-farm-crate.jpg", alt: "Mithren Agro crate full of fresh vegetables on a farm table at sunrise" }}
      >
        <p>{intro ?? "We work with the land and the people who depend on it: those who grow food, and those who cook it at home every day."}</p>
      </OpportunityHero>

      <Container className="space-y-12 py-8 sm:space-y-16 sm:py-12">
        <section aria-labelledby="story-title" className="grid gap-6 lg:grid-cols-2 lg:gap-12">
          <div>
            <SectionTitle id="story-title" eyebrow="Our history">From the field to the family table</SectionTitle>
          </div>
          <div className="space-y-4 leading-relaxed text-muted-foreground">{story.map((text, i) => <p key={i}>{text}</p>)}</div>
        </section>

        <section aria-labelledby="mission-title" className="grid gap-6 rounded-3xl bg-soft p-6 ring-1 ring-border sm:p-10 md:grid-cols-2 md:gap-12">
          <h2 id="mission-title" className="sr-only">Our mission and vision</h2>
          {[
            { Icon: Target, title: "Our mission", text: "To make good, honestly described food easy to reach, and to help the people who grow and sell it earn a steady place in the market." },
            { Icon: Sprout, title: "What we work towards", text: "Farms that stay healthy for the next generation, and homes that know and trust where their food comes from." },
          ].map(({ Icon, title, text }) => (
            <div key={title}>
              <Icon className="size-7 text-primary" aria-hidden="true" />
              <h3 className="mt-3 font-heading text-xl font-semibold">{title}</h3>
              <p className="mt-2 leading-relaxed text-foreground/80">{text}</p>
            </div>
          ))}
        </section>

        <section aria-labelledby="support-title">
          <SectionTitle id="support-title" eyebrow="Customers first">Our commitment to you</SectionTitle>
          <ul className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
            {promises.map(({ Icon, title, text }) => (
              <li key={title} className="border-t-2 border-primary/30 pt-4">
                <Icon className="size-6 text-primary" aria-hidden="true" />
                <h3 className="mt-3 font-heading text-base font-semibold">{title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{text}</p>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm text-muted-foreground">
            Need a hand? Visit <Link href="/support" className="font-medium text-primary underline underline-offset-4">Help &amp; support</Link>.
          </p>
        </section>

        <section aria-labelledby="projects-title">
          <SectionTitle id="projects-title" eyebrow="Our work">Completed projects</SectionTitle>
          <p className="mt-2 max-w-2xl text-muted-foreground">{completedProjects.length} projects across farming, livestock, renewable energy and forestry.</p>
          {completedProjects.some((project) => project.placeholder) && (
            <ProvisionalNotice title="Project details are being confirmed" className="mt-4">
              The names, descriptions and pictures below are samples. Confirmed locations, dates and photographs will replace them.
            </ProvisionalNotice>
          )}
          <ul aria-label="Completed projects" className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {completedProjects.map((project) => (
              <li key={project.name} className="surface-card overflow-hidden rounded-3xl">
                <div className="relative aspect-[16/9] bg-muted">
                  <Image src={project.image} alt="" fill sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw" className="object-cover" />
                </div>
                <div className="p-5">
                  <p className="text-xs font-semibold tracking-wide text-brand uppercase">{project.field}{project.placeholder && " · Sample"}</p>
                  <h3 className="mt-1.5 font-heading text-lg leading-snug font-semibold">{project.name}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{project.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <ProvisionalNotice title="Company details to be added">
          The company’s registered address, registration details and official contact channels will be published here and on the{" "}
          <Link href="/support" className="font-medium text-primary underline underline-offset-4">Help &amp; support</Link> page once confirmed.
        </ProvisionalNotice>
      </Container>
    </main>
  );
}

// The published text comes live from the backend, so it loads inside this boundary.
export default function AboutPage() {
  return (
    <Suspense fallback={<PageLoading label="Loading…" />}>
      <AboutPageContent />
    </Suspense>
  );
}
