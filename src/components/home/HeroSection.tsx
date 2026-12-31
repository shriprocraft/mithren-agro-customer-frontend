import Image from "next/image";
import { Container } from "@/components/layout/Container";
import { HeroSlides, type HeroSlide } from "@/components/home/HeroSlides";
import { OpportunityStrip } from "@/components/home/OpportunityStrip";
import { Heading } from "@/components/ui/typography";

// All supplied by Mithren Agro (docs/IMAGE_CREDITS.md).
const heroSlides: HeroSlide[] = [
  {
    src: "/images/home/hero-slide-irrigation.jpg",
    alt: "Long rows of green crops under a fine spray of water, with trees and hills behind",
    position: "object-[50%_45%]",
  },
  {
    src: "/images/home/hero-slide-tractor-field.jpg",
    alt: "Tractor spraying long rows of green crops beside a wooded hillside at dusk",
    position: "object-[50%_60%]",
  },
  {
    src: "/images/home/hero-slide-young-plant.jpg",
    alt: "Young green plant growing in dark soil with the sun behind it",
    position: "object-[50%_50%]",
  },
];

// The homepage opens with this photograph directly under the announcement bar. SiteHeader detects
// #home-hero and lays itself over the top of it: the header keeps a fixed height there (h-28 on phones,
// h-30 from lg) and this section pulls up by the same amount (-mt-28 / lg:-mt-30), with the copy padded
// to clear it. Keep the two in step.
//
// Phones and tablets: the photograph is a full-bleed band (the header over its sky), centred on the
// photo, fading into the page; the copy follows below it. From lg the photograph fills it. At
// every width the hero is at least the whole first window under the announcement bar (at least 34rem from lg), so
// About Mithren Agro starts below the fold; and the copy sits on the open field on the left behind a soft light wash that clears
// before the subject. From xl the photo's box starts 12% in and runs 5% past the right edge, anchored to
// its right, so the subject sits on the right (checked at 1280–1920 wide) and the copy stays clear. From xl the copy lines up
// with the logo (the header's xl:px-10 gutter). The opportunity buttons run along the
// bottom. The photographs move on every 3 seconds (HeroSlides); the copy and buttons stay still.
export function HeroSection() {
  return (
    <section
      id="home-hero"
      aria-labelledby="hero-title"
      className="relative isolate -mt-28 flex min-h-[calc(100svh-2.375rem)] flex-col overflow-hidden bg-background sm:min-h-[calc(100svh-1.875rem)] lg:-mt-30 lg:h-[calc(100svh-1.875rem)] lg:min-h-[34rem]"
    >
      <div className="relative h-[clamp(23rem,54svh,28rem)] overflow-hidden min-[480px]:h-[27rem] sm:h-[32rem] md:h-[34rem] lg:absolute lg:inset-y-0 lg:right-0 lg:left-0 lg:-z-10 lg:h-auto xl:-right-[5%] xl:left-[12%] lg:[mask-image:linear-gradient(to_right,transparent_17%,black_60%)] xl:[mask-image:linear-gradient(to_right,transparent_7%,black_51%)]">
        <HeroSlides slides={heroSlides} />
        {/* A light wash under the header keeps the logo crisp against the sky. From lg it covers the left
            only (the controls are frosted chips): it never washes out the right of the hero. */}
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-32 bg-linear-to-b from-white/85 via-white/45 to-transparent sm:from-white/70 sm:via-white/30 lg:h-28 lg:[mask-image:linear-gradient(to_right,black_30%,transparent_60%)]" />
        {/* Phones and tablets: the band fades into the page where the copy begins. */}
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-28 bg-linear-to-t from-background via-background/70 to-transparent lg:hidden" />
      </div>
      {/* From lg: white on the left for the copy, melting into the photograph before its subject. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 hidden bg-[linear-gradient(90deg,var(--background)_0%,color-mix(in_oklab,var(--background),transparent_6%)_26%,color-mix(in_oklab,var(--background),transparent_45%)_40%,transparent_56%)] lg:block"
      />
      {/* Leaves framing the white: down the left edge from lg, beside the copy on the right on phones and tablets. */}
      <Image
        src="/images/home/hero-leaves.webp"
        alt=""
        width={720}
        height={1229}
        loading="eager"
        sizes="(min-width: 1024px) 32rem, 14rem"
        className="pointer-events-none absolute -right-7 bottom-0 -z-10 h-[24rem] w-auto max-w-none -scale-x-100 opacity-80 [mask-image:linear-gradient(to_top,transparent,black_22%,black_64%,transparent_80%)] select-none sm:h-[26rem] lg:right-auto lg:-left-20 lg:h-full lg:scale-x-100 lg:[mask-image:none] lg:opacity-100 xl:-left-18 2xl:-left-10"
      />

      <Container className="relative -mt-12 flex flex-1 flex-col pb-5 sm:-mt-16 sm:pb-6 lg:mt-0 lg:pt-28 xl:px-10">
        <div className="flex max-w-xl flex-1 animate-in flex-col duration-500 fade-in slide-in-from-bottom-3 motion-reduce:animate-none after:flex-1 lg:max-w-[30rem] lg:before:flex-2 xl:max-w-[38rem]">
          <Heading as="h1" id="hero-title" variant="display" className="leading-[1.2] text-shadow-hero lg:leading-[1.2] xl:leading-[1.24]">
            From Farm Fresh{" "}
            <span className="block">
              to <span className="text-primary">Future Ready</span>
            </span>
          </Heading>
          {/* Title and line stay together, a little below the middle of the open space (before/after share it 2:1). */}
          <p className="mt-5 max-w-[22rem] text-base leading-relaxed text-balance text-foreground/85 text-shadow-hero-soft sm:mt-6 sm:text-[1.0625rem] xl:mt-8 xl:max-w-[26rem] xl:text-[1.1875rem]">
            Shop fresh produce, pantry essentials and more from independent sellers, all in one place.
          </p>
        </div>
      </Container>

      {/* At the bottom of the window, lifted off its edge. */}
      <div className="relative mt-auto pb-6 lg:mt-0 lg:pb-10">
        <OpportunityStrip />
      </div>
    </section>
  );
}
