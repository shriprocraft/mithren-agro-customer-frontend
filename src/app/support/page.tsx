import type { Metadata } from "next";
import Link from "next/link";
import { LifeBuoy, Mail, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supportEmail, supportMailto, supportWhatsApp, supportWhatsAppLink } from "@/config/support";
import { getSiteContent } from "@/services/site-content";
import { BackToAccountLink } from "@/components/account/BackToAccountLink";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { Container } from "@/components/layout/Container";
import { FaqList, type Faq } from "@/components/opportunities/FaqList";
import { Heading } from "@/components/ui/typography";
import { policyConfig } from "@/config/policies";
import { orderStatusLabels } from "@/lib/orders";

export const metadata: Metadata = { title: "Help & support" };

// Answers describe what the store actually does (checked against the order, checkout and tracking code).
// Contact us offers the support email (config/support.ts), the Super Admin's contact details, and a
// WhatsApp button once a support number is set.
const groups: { title: string; faqs: Faq[] }[] = [
  {
    title: "Orders and tracking",
    faqs: [
      { q: "Where can I see my orders?", a: <>In <Link href="/account/orders" className="font-medium text-primary underline-offset-4 hover:underline">My orders</Link>, or from the account menu in the header. Orders are kept in your account, so you can see them on any device after signing in.</> },
      { q: "How do I track an order?", a: <>Use “Track order” on the confirmation page, open the order in My orders, or go to <Link href="/account/track" className="font-medium text-primary underline-offset-4 hover:underline">Track order</Link>. Each order shows its status as it moves from Order Placed to Delivered, with the progress of each seller’s items. Tracking shows these status updates, not a live map.</> },
      { q: "How do I pay?", a: "Orders are currently paid by Cash on Delivery: pay in cash when your order arrives. You can ask to cancel an order until it is packed (status “Ready for Dispatch”)." },
    ],
  },
  {
    title: "Addresses and checkout",
    faqs: [
      { q: "Do I need an account to check out?", a: "You can browse, search and fill your cart without one, but you need to sign in (with a one-time code sent to your mobile number or email, or with Google) before placing an order. Your cart is kept while you sign in." },
      { q: "How do I change my default address?", a: <>In <Link href="/account/addresses" className="font-medium text-primary underline-offset-4 hover:underline">My Addresses</Link>, choose “Set as default”. Checkout preselects it.</> },
      { q: "Are delivery charges or taxes added?", a: "Any delivery charge or tax is shown at checkout before you place your order." },
    ],
  },
  {
    title: "Your account",
    faqs: [
      { q: "How do I create an account?", a: "Sign in for the first time with a one-time code sent to your mobile number or email, or with Google. Your account is created then, and we ask for your name." },
    ],
  },
  {
    title: "Returns, refunds and cancellations",
    faqs: [
      { q: "Can I cancel an order?", a: <>You can ask to cancel an order until it is packed (status “{orderStatusLabels[policyConfig.cancellation.packedStatus]}”). While no seller has accepted it, use “Cancel order” on the order’s page in <Link href="/account/orders" className="font-medium text-primary underline-offset-4 hover:underline">My orders</Link>. After a seller accepts it, contact customer support and we will cancel it if it hasn’t been packed yet. See the <Link href="/cancellation-refund-policy" className="font-medium text-primary underline-offset-4 hover:underline">Cancellation and Refund Policy</Link>.</> },
      { q: "Which products can be returned?", a: <>Eligible {policyConfig.returns.eligibleCategoryLabel} can be returned within {policyConfig.returns.windowDays} days of delivery. Other categories have no routine return, but you can always report an incorrect, damaged, missing or defective item. See the <Link href="/return-policy" className="font-medium text-primary underline-offset-4 hover:underline">Return Policy</Link>.</> },
      { q: "Can the policies change?", a: "Our policies may be updated from time to time. The version shown when you place an order applies to that order." },
    ],
  },
];

export default async function SupportPage() {
  // Published FAQs and contact details (Super Admin: Content and Settings) replace the built-in ones.
  const site = await getSiteContent();
  const faqGroups = site?.faqs.length
    ? [{ title: "Frequently asked questions", faqs: site.faqs.map((f): Faq => ({ q: f.question, a: f.answer })) }]
    : groups;
  const email = site?.support.support_email || supportEmail;
  const whatsapp = site?.support.whatsapp || supportWhatsApp;
  const { support_phone: phone, hours, address } = site?.support ?? {};
  return (
    <main id="main-content" className="flex-1">
      <Container className="max-w-4xl pt-4 pb-10 sm:pt-6 lg:pt-8">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Help & support" }]} />
        <div className="mt-2"><BackToAccountLink /></div>
        <Heading as="h1" variant="h1" className="mt-2 text-[1.625rem] sm:text-4xl">Help &amp; support</Heading>
        <p className="mt-2 text-muted-foreground">{site?.text?.support_intro || "Answers about orders, tracking, addresses and your account."}</p>

        <div id="faqs" className="mt-8 scroll-mt-6 space-y-8 lg:scroll-mt-36">
          {faqGroups.map((group) => (
            <section key={group.title} aria-labelledby={`faq-${group.title}`}>
              <h2 id={`faq-${group.title}`} className="font-heading text-lg font-semibold">{group.title}</h2>
              <div className="mt-3"><FaqList faqs={group.faqs} /></div>
            </section>
          ))}

          <section id="contact" aria-labelledby="contact-title" className="scroll-mt-6 lg:scroll-mt-36 flex gap-4 rounded-3xl bg-soft p-5 ring-1 ring-border sm:p-6">
            <LifeBuoy className="size-6 shrink-0 text-brand" aria-hidden="true" />
            <div className="min-w-0">
              <h2 id="contact-title" className="font-heading text-lg font-semibold">Contact us</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {site?.text?.contact_intro || "Can’t find your answer? Email our customer support team. Include your order ID (MA-…) if your question is about an order."}
              </p>
              <p className="mt-3 text-sm">
                <span className="text-muted-foreground">Email: </span>
                <a href={email === supportEmail ? supportMailto : `mailto:${email}`} className="font-medium break-all text-primary underline-offset-4 hover:underline">{email}</a>
              </p>
              {phone && (
                <p className="mt-1 text-sm">
                  <span className="text-muted-foreground">Phone: </span>
                  <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className="font-medium text-primary underline-offset-4 hover:underline">{phone}</a>
                </p>
              )}
              {hours && <p className="mt-1 text-sm"><span className="text-muted-foreground">Hours: </span>{hours}</p>}
              {address && <p className="mt-1 text-sm whitespace-pre-line"><span className="text-muted-foreground">Address: </span>{address}</p>}
              <div className="mt-4 flex flex-wrap gap-3">
                <Button asChild>
                  <a href={email === supportEmail ? supportMailto : `mailto:${email}`}><Mail aria-hidden="true" />Email support</a>
                </Button>
                {whatsapp && (
                  <Button asChild variant="outline">
                    <a href={supportWhatsAppLink(whatsapp)} target="_blank" rel="noopener noreferrer">
                      <MessageCircle aria-hidden="true" />Chat on WhatsApp<span className="sr-only"> (opens WhatsApp)</span>
                    </a>
                  </Button>
                )}
              </div>
            </div>
          </section>
        </div>
      </Container>
    </main>
  );
}
