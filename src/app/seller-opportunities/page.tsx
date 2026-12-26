import type { Metadata } from "next";
import { BadgeCheck, Store } from "lucide-react";
import { RolePage, type RoleContent } from "@/components/opportunities/RolePage";
import { SELLER_SITE_URL } from "@/config/external-links";

export const metadata: Metadata = {
  title: "Seller Opportunities",
  description: "How Seller Agents could take part in Mithren Agro. Proposed benefits, subject to final company policy.",
};

const seller: RoleContent = {
  page: "Seller Opportunities",
  name: "Seller Agent",
  Icon: Store,
  ResponsibilitiesIcon: BadgeCheck,
  title: "Help local farmers sell to more customers",
  intro: "Mithren Agro connects independent farmers and suppliers with customers. Seller Agents would work in their own area, bringing local sellers onto the marketplace.",
  summary: "Help local farmers and agricultural suppliers reach more customers through the marketplace.",
  image: { src: "/images/home/marketplace-banner.jpg", alt: "Market stall with crates of colourful fruit and vegetables" },
  benefits: [
    "Potential access to customer demand through the marketplace.",
    "Connect local farmers and customers in your area.",
    "Help local agricultural businesses reach more buyers.",
    "Use digital tools to manage eligible product listings and the catalogue.",
    "Keep prices and product availability up to date for the sellers you support.",
    "Help coordinate orders between sellers and the marketplace.",
    "See your assigned responsibilities and eligible earnings clearly.",
    "Build lasting relationships with local farmers and customers.",
    "Training and onboarding resources, if offered.",
    "Transparent information about applicable commissions and payment schedules.",
    "Room to grow alongside the marketplace as it expands, subject to the final business model.",
  ],
  responsibilities: [
    "Help onboard eligible sellers and agricultural suppliers.",
    "Assist with product information and listing accuracy.",
    "Follow applicable quality, verification and platform policies.",
    "Support seller-related coordination when required.",
    "Communicate honestly with customers and suppliers.",
  ],
  portal: { label: "Seller Portal", href: SELLER_SITE_URL },
  eligibility:
    "Mithren Agro reviews each application and confirms the eligibility and verification steps with you. They are expected to cover identity verification and agreement to the agent terms.",
  applyStep: "Register on the Seller Portal.",
  policies: ["Agent terms and conditions", "Commission terms", "Eligibility and verification requirements", "Code of conduct"],
  faqs: [{ q: "How do I apply?", a: "Seller Agents register on the Mithren Agro Seller Portal." }],
  ctaText: "Register as a seller on the Seller Portal. The Mithren Agro team will be in touch.",
  other: { href: "/delivery-opportunities", question: "Would you rather deliver orders?", label: "See Delivery Opportunities" },
};

export default function SellerOpportunitiesPage() {
  return <RolePage role={seller} />;
}
