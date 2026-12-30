import type { Metadata } from "next";
import { Route, Truck } from "lucide-react";
import { DeliveryApplicationDialog } from "@/components/opportunities/DeliveryApplicationDialog";
import { RolePage, type RoleContent } from "@/components/opportunities/RolePage";
import { DELIVERY_SITE_URL } from "@/config/external-links";

export const metadata: Metadata = {
  title: "Delivery Opportunities",
  description: "How Delivery Partners could take part in Mithren Agro. Proposed benefits, subject to final company policy.",
};

// New applicants send the form, which the backend emails to the team; the Delivery Portal is where approved
// partners sign in.
const delivery: RoleContent = {
  page: "Delivery Opportunities",
  name: "Delivery Partner",
  noun: "delivery partner",
  title: "Bring local produce to customers’ homes",
  intro: "Mithren Agro connects independent farmers and suppliers with customers. Delivery Partners would work in their own area, delivering their produce to customers’ homes.",
  image: { src: "/images/home/hero-produce.jpg", alt: "Wicker basket of tomatoes, greens and fruit on a sunny lawn" },
  notice: {
    title: "Proposed benefits — subject to final company policy",
    text: "The benefits and responsibilities below are proposals, not confirmed terms. Earnings and payment terms will be confirmed during onboarding, eligibility and verification requirements will be announced, and final terms and conditions will be published before registration opens.",
  },
  details: {
    Icon: Truck,
    ResponsibilitiesIcon: Route,
    summary: "Support local agricultural deliveries and help orders reach customers carefully and on time.",
    benefits: [
      "Support local agricultural delivery operations.",
      "Flexible availability, where the operational model permits.",
      "Clear delivery assignments and order information.",
      "Transparent visibility into applicable delivery payments.",
      "Potential earning opportunities, subject to the actual business model.",
      "Contribute to faster and more reliable deliveries.",
      "Delivery instructions and onboarding resources, if offered.",
    ],
    responsibilities: [
      "Deliver assigned orders according to platform procedures.",
      "Handle agricultural products with care.",
      "Follow delivery instructions and customer communication guidelines.",
      "Meet customer service expectations: be courteous, careful and on time.",
      "Keep delivery status updates accurate.",
      "Follow applicable safety and verification procedures.",
    ],
  },
  portal: { label: "Delivery Portal", href: DELIVERY_SITE_URL },
  eligibility:
    "Mithren Agro reviews each application and confirms the eligibility and verification steps with you. They are expected to cover identity verification and agreement to the partner terms; Delivery Partners may also need to meet requirements that apply to deliveries.",
  applyStep: "Send your details with the form at the top of this page.",
  onboarding: [
    "An introduction to the marketplace, its sellers and how orders flow.",
    "Platform policies, safety and verification procedures.",
    "How to use the Delivery Portal for assignments and status updates.",
    "The confirmed payment terms for your role.",
  ],
  policies: ["Partner terms and conditions", "Delivery payment terms", "Eligibility and verification requirements", "Code of conduct and safety guidelines"],
  faqs: [
    { q: "How do I apply?", a: "Choose “Apply as a Delivery Partner” at the top of this page and fill in the short form, and someone from the Mithren Agro team will contact you." },
    { q: "What is the Delivery Portal for?", a: "It is where approved delivery partners sign in. If you are new, send the form first." },
  ],
  other: { href: "/seller-opportunities", question: "Would you rather sell your produce?", label: "See Seller Opportunities" },
};

export default function DeliveryOpportunitiesPage() {
  return <RolePage role={delivery} apply={(className) => <DeliveryApplicationDialog className={className} />} />;
}
