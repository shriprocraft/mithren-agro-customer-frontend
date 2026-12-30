import type { Metadata } from "next";
import { RolePage, type RoleContent } from "@/components/opportunities/RolePage";
import { SELLER_SITE_URL } from "@/config/external-links";

export const metadata: Metadata = {
  title: "Seller Opportunities",
  description: "Sell your produce on Mithren Agro: how farmers and suppliers register, get verified and start selling.",
};

// Sellers register and work on the Seller Portal; its button is in the hero only. By the owner's request this page has
// no benefits and responsibilities, and no terms section.
const seller: RoleContent = {
  page: "Seller Opportunities",
  name: "Seller",
  noun: "seller",
  title: "Sell what you grow to more customers",
  intro: "Mithren Agro connects independent farmers and suppliers with customers. As a seller, you list your own products on the marketplace and reach people beyond your local market.",
  image: { src: "/images/home/marketplace-banner.jpg", alt: "Market stall with crates of colourful fruit and vegetables" },
  notice: {
    title: "Subject to final company policy",
    text: "What you read here is a guide, not confirmed terms. Commission and payment terms will be confirmed during onboarding.",
  },
  portal: { label: "Seller Portal", href: SELLER_SITE_URL },
  eligibility:
    "Farmers, stores and suppliers of agricultural products can register. Mithren Agro reviews each application and confirms the eligibility and verification steps with you; they are expected to cover identity verification.",
  applyStep: "Register on the Seller Portal.",
  onboarding: [
    "An introduction to the marketplace and how orders flow.",
    "Platform policies, quality standards and verification procedures.",
    "How to use the Seller Portal for your products, prices, stock and orders.",
    "The confirmed commission and payment terms.",
  ],
  faqs: [
    { q: "How do I apply?", a: "Register on the Mithren Agro Seller Portal, using the button at the top of this page." },
    { q: "When do my products appear in the shop?", a: "Mithren Agro reviews each new product you submit. Once it is approved, customers can see it." },
  ],
  other: { href: "/delivery-opportunities", question: "Would you rather deliver orders?", label: "See Delivery Opportunities" },
};

export default function SellerOpportunitiesPage() {
  return <RolePage role={seller} />;
}
