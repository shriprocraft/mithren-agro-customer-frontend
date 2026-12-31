import { act, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HERO_SLIDE_MS, HeroSlides } from "@/components/home/HeroSlides";

const slides = ["a", "b", "c"].map((name) => ({ src: `/${name}.jpg`, alt: name, position: "object-center" }));
const shown = (root: HTMLElement) => root.querySelector('[aria-hidden="false"] img')!.getAttribute("alt");
// next/image reports a load after the photo has decoded.
const load = (image: Element) => act(async () => void fireEvent.load(image));
const tick = (ms = HERO_SLIDE_MS) => act(() => vi.advanceTimersByTime(ms));

describe("HeroSlides", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("moves on every 3 seconds, round to the first again, with no buttons", async () => {
    const { container } = render(<HeroSlides slides={slides} />);
    for (const image of container.querySelectorAll("img")) await load(image);
    expect(HERO_SLIDE_MS).toBe(3000);
    tick(2999);
    expect(shown(container)).toBe("a");
    tick(1);
    expect(shown(container)).toBe("b");
    tick();
    expect(shown(container)).toBe("c");
    tick();
    expect(shown(container)).toBe("a");
    expect(container.querySelector("button")).toBeNull();
  });

  it("stays on the photo it has until the next one has loaded", async () => {
    const { container } = render(<HeroSlides slides={slides} />);
    tick(HERO_SLIDE_MS * 2);
    expect(shown(container)).toBe("a");
    await load(container.querySelectorAll("img")[1]!);
    tick();
    expect(shown(container)).toBe("b");
  });
});
