import Link from "next/link";
import { ArrowRight, Handshake, Sprout, Store, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/layout/Container";

// The ways to take part, each with a page of its own. No earnings or returns are promised here or there.
const opportunities = [
  { Icon: Sprout, title: "Investor Opportunities", text: "Explore farm projects", href: "/investors" },
  { Icon: Handshake, title: "Agent Benefits", text: "Introduce investors to us", href: "/agent-benefits" },
  { Icon: Store, title: "Seller Opportunities", text: "Sell what you grow", href: "/seller-opportunities" },
  { Icon: Truck, title: "Delivery Opportunities", text: "Deliver orders in your area", href: "/delivery-opportunities" },
];

// Four buttons across the bottom of the hero, in the primary green so they stand out against the photograph.
// Phones show the titles only, in a 2 × 2 grid.
export function OpportunityStrip() {
  return (
    <Container className="xl:px-10">
      <nav aria-label="Opportunities">
        <ul className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
          {opportunities.map(({ Icon, title, text, href }) => (
            <li key={href}>
              <Button
                asChild
                className="group h-full min-h-16 w-full justify-start gap-2.5 rounded-2xl px-3 py-2.5 text-left whitespace-normal shadow-lg transition hover:-translate-y-0.5 motion-reduce:transform-none sm:gap-3 sm:px-4 sm:py-3.5 xl:min-h-20"
              >
                <Link href={href}>
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-card text-primary sm:size-11">
                    <Icon className="size-[1.125rem] sm:size-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1 leading-snug">
                    <span className="block text-[0.8125rem] font-semibold sm:text-base lg:text-[0.9375rem]">{title}</span>
                    <span className="mt-0.5 hidden text-sm font-normal sm:block lg:hidden xl:block">{text}</span>
                  </span>
                  <ArrowRight className="hidden size-5 shrink-0 transition-transform group-hover:translate-x-1 motion-reduce:transition-none sm:block" aria-hidden="true" />
                </Link>
              </Button>
            </li>
          ))}
        </ul>
      </nav>
    </Container>
  );
}
