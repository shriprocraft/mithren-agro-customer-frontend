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

// Four white glass buttons, a hint of green, across the bottom of the hero: the photograph shows through, blurred. On hover a
// button lifts, brightens and a sheen crosses it. Phones show the titles only, in a 2 × 2 grid.
export function OpportunityStrip() {
  return (
    <Container className="xl:px-10">
      <nav aria-label="Opportunities">
        <ul className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
          {opportunities.map(({ Icon, title, text, href }) => (
            <li key={href}>
              <Button
                asChild
                variant="glass"
                className="group relative h-full min-h-16 w-full justify-start gap-2 overflow-hidden rounded-2xl px-2.5 py-2.5 text-left whitespace-normal transition duration-300 hover:-translate-y-1 motion-reduce:transform-none motion-reduce:transition-none sm:gap-3 sm:px-4 sm:py-3.5 xl:min-h-20"
              >
                <Link href={href}>
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-0 -left-2/3 w-1/2 -skew-x-12 bg-linear-to-r from-transparent via-white/60 to-transparent transition-[left] duration-700 group-hover:left-[120%] motion-reduce:hidden"
                  />
                  <span className="relative grid size-8 shrink-0 place-items-center rounded-full bg-card text-primary shadow-card sm:size-11">
                    <Icon className="size-[1.125rem] sm:size-5" aria-hidden="true" />
                  </span>
                  <span className="relative min-w-0 flex-1 leading-snug">
                    <span className="block text-[0.8125rem] font-semibold sm:text-base lg:text-[0.9375rem] xl:text-sm 2xl:text-[0.9375rem]">{title}</span>
                    <span className="mt-0.5 hidden text-sm font-medium sm:block lg:hidden xl:block xl:text-xs 2xl:text-sm">{text}</span>
                  </span>
                  <ArrowRight className="relative hidden size-5 shrink-0 text-primary-hover transition-transform group-hover:translate-x-1 motion-reduce:transition-none sm:block" aria-hidden="true" />
                </Link>
              </Button>
            </li>
          ))}
        </ul>
      </nav>
    </Container>
  );
}
