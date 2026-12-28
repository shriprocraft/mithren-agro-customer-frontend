import Image from "next/image";
import { Container } from "@/components/layout/Container";
import { OpportunityStrip } from "@/components/home/OpportunityStrip";
import { Heading } from "@/components/ui/typography";

// Supplied by Mithren Agro (public/images/Mithren_Agro_Hero_6K_6000x3375.png, see docs/IMAGE_CREDITS.md),
// served from a 2880×1620 export. 16:9: sky and trees across the top, open field rows on the left, the
// branded crate centre-right (x ≈ 40–91%, y ≈ 20–85% of the frame).
const heroPhoto = {
  src: "/images/home/mithren-hero-crate.jpg",
  alt: "Wooden Mithren Agro crate overflowing with lettuce, carrots, tomatoes, peppers and cucumbers in a sunlit field",
  width: 2880,
  height: 1620,
};

// The homepage opens with this photograph directly under the announcement bar. SiteHeader detects
// #home-hero and lays itself over the top of it: the header keeps a fixed height there (h-28 on phones,
// h-30 from lg) and this section pulls up by the same amount (-mt-28 / lg:-mt-30), with the copy padded
// to clear it. Keep the two in step.
//
// Phones and tablets: the photograph is a full-bleed band (the header over its sky), centred on the
// crate, fading into the page; the copy follows below it. From lg the photograph fills it. At
// every width the hero is at least the whole first window under the announcement bar (at least 34rem from lg), so
// About Mithren Agro starts below the fold; and the copy sits on the open field on the left behind a soft light wash that clears
// before the crate. From xl the photo's box starts 12% in and runs 5% past the right edge, anchored to
// its right, so the whole crate sits on the right (checked at 1280–1920 wide) and the copy stays clear. From xl the copy lines up
// with the logo (the header's xl:px-10 gutter). The opportunity buttons run along the
// bottom. One image element at every width, so the LCP image is never downloaded twice.
export function HeroSection() {
  return (
    <section
      id="home-hero"
      aria-labelledby="hero-title"
      className="relative isolate -mt-28 flex min-h-[calc(100svh-2.375rem)] flex-col overflow-hidden bg-background sm:min-h-[calc(100svh-1.875rem)] lg:-mt-30 lg:h-[calc(100svh-1.875rem)] lg:min-h-[34rem]"
    >
      <div className="relative h-[23rem] min-[480px]:h-[27rem] sm:h-[32rem] md:h-[34rem] lg:absolute lg:inset-y-0 lg:right-0 lg:left-0 lg:-z-10 lg:h-auto xl:-right-[5%] xl:left-[12%] xl:[mask-image:linear-gradient(to_right,transparent,black_16%)]">
        <Image
          src={heroPhoto.src}
          alt={heroPhoto.alt}
          fill
          preload
          fetchPriority="high"
          sizes="100vw"
          className="object-cover object-[62%_60%] sm:object-[56%_60%] lg:object-[38%_60%] xl:object-[100%_60%]"
        />
        {/* A light wash under the header keeps the logo crisp against the sky. From lg it covers the left
            only (the controls are frosted chips): it never washes out the crate or the right of the hero. */}
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-32 bg-linear-to-b from-white/85 via-white/45 to-transparent sm:from-white/70 sm:via-white/30 lg:h-28 lg:[mask-image:linear-gradient(to_right,black_30%,transparent_60%)]" />
        {/* Phones and tablets: the band fades into the page where the copy begins. */}
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-28 bg-linear-to-t from-background via-background/70 to-transparent lg:hidden" />
      </div>
      {/* From lg: a light wash over the field on the left for the copy, clear before the crate. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 hidden bg-[linear-gradient(90deg,color-mix(in_oklab,var(--background),transparent_4%)_0%,color-mix(in_oklab,var(--background),transparent_18%)_30%,color-mix(in_oklab,var(--background),transparent_70%)_46%,transparent_60%)] lg:block"
      />

      <Container className="relative -mt-12 pb-5 sm:-mt-16 sm:pb-7 lg:mt-0 lg:flex lg:flex-1 lg:items-center lg:pt-28 lg:pb-6 xl:px-10">
        <div className="max-w-xl animate-in duration-500 fade-in slide-in-from-bottom-3 motion-reduce:animate-none lg:max-w-[30rem] xl:max-w-xl">
          <Heading as="h1" id="hero-title" variant="display">
            Good Food
            <span className="block">Grows a Better</span>
            <span className="block text-primary">Tomorrow</span>
          </Heading>
          <p className="mt-3 max-w-[24rem] text-[0.9375rem] leading-relaxed text-pretty text-foreground/85 sm:mt-4 sm:text-base lg:max-w-[23rem] xl:mt-5 xl:max-w-[30rem] xl:text-[1.0625rem]">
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
