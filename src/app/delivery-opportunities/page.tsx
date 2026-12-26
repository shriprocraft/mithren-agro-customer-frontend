import type { Metadata } from "next";
import { Route, Truck } from "lucide-react";
import { DeliveryApplicationDialog } from "@/components/opportunities/DeliveryApplicationDialog";
import { RolePage, type RoleContent } from "@/components/opportunities/RolePage";
import { DELIVERY_SITE_URL } from "@/config/external-links";

export const metadata: Metadata = {
  title: "Delivery Opportunities",
  description: "How Delivery Agents could take part in Mithren Agro. Proposed benefits, subject to final company policy.",
};

// New applicants send the form, which the backend emails to the team; the Delivery Portal is where approved
// partners sign in.
const delivery: RoleContent = {
  page: "Delivery Opportunities",
  name: "Delivery Agent",
  Icon: Truck,
  ResponsibilitiesIcon: Route,
  title: "Bring local produce to customers’ homes",
  intro: "Mithren Agro connects independent farmers and suppliers with customers. Delivery Agents would work in their own area, delivering their produce to customers’ homes.",
  summary: "Support local agricultural deliveries and help orders reach customers carefully and on time.",
  image: { src: "/images/home/hero-produce.jpg", alt: "Wicker basket of tomatoes, greens and fruit on a sunny lawn" },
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
  portal: { label: "Delivery Portal", href: DELIVERY_SITE_URL },
  eligibility:
    "Mithren Agro reviews each application and confirms the eligibility and verification steps with you. They are expected to cover identity verification and agreement to the agent terms; Delivery Agents may also need to meet requirements that apply to deliveries.",
  applyStep: "Send your details with the Delivery Agent form on this page.",
  policies: ["Agent terms and conditions", "Delivery payment terms", "Eligibility and verification requirements", "Code of conduct and safety guidelines"],
  faqs: [
    { q: "How do I apply?", a: "Fill in the short form under “Apply as a Delivery Agent”, and someone from the Mithren Agro team will contact you." },
    { q: "What is the Delivery Portal for?", a: "It is where approved delivery partners sign in. If you are new, send the form first." },
  ],
  ctaText: "Send your details to join as a Delivery Agent, and the Mithren Agro team will be in touch. Already approved? Sign in on the Delivery Portal.",
  other: { href: "/seller-opportunities", question: "Would you rather work with sellers?", label: "See Seller Opportunities" },
};

export default function DeliveryOpportunitiesPage() {
  return <RolePage role={delivery} apply={(className) => <DeliveryApplicationDialog className={className} />} />;
}
