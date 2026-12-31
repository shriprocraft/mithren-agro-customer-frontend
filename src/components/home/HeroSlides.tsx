"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

export interface HeroSlide {
  src: string;
  alt: string;
  /** object-position classes: where the photo's subject is, so it stays in view at every width. */
  position: string;
}

export const HERO_SLIDE_MS = 3000;

// The hero's photographs, moving on by themselves every 3 seconds with no controls (owner's request, 31 Dec 2026).
// The first is the page's LCP image and the only one preloaded. The show waits while the tab is hidden and until the
// next photo has loaded, so a slow connection never slides to an empty frame. With reduced motion the photo changes
// in place instead of sliding. Give it one photo or at least three: with two, the same one would have to leave on the
// left and come in from the right at once.
export function HeroSlides({ slides }: { slides: HeroSlide[] }) {
  const [{ index, previous }, setShown] = useState<{ index: number; previous: number | null }>({ index: 0, previous: null });
  const loaded = useRef(new Set<number>());

  useEffect(() => {
    if (slides.length < 2) return;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      setShown((shown) => {
        const next = (shown.index + 1) % slides.length;
        return loaded.current.has(next) ? { index: next, previous: shown.index } : shown;
      });
    }, HERO_SLIDE_MS);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  return slides.map((slide, i) => (
    <div
      key={slide.src}
      aria-hidden={i !== index}
      className={cn(
        "absolute inset-0",
        i === index || i === previous ? "transition-transform duration-700 ease-in-out motion-reduce:transition-none" : "invisible",
        i === index ? "translate-x-0" : i === previous ? "-translate-x-full" : "translate-x-full",
      )}
    >
      <Image
        ref={(image) => {
          // Already in the browser before React attached onLoad.
          if (image?.complete && image.naturalWidth > 0) loaded.current.add(i);
        }}
        onLoad={() => loaded.current.add(i)}
        src={slide.src}
        alt={slide.alt}
        fill
        preload={i === 0}
        loading={i === 0 ? undefined : "eager"}
        fetchPriority={i === 0 ? "high" : "low"}
        sizes="100vw"
        className={cn("object-cover", slide.position)}
      />
    </div>
  ));
}
