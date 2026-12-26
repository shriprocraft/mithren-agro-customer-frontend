"use client";

import { useState } from "react";
import Image from "next/image";
import type { CategoryPicture } from "@/lib/category-picture";

/** The picture part of a category card. One that can't be loaded disappears, leaving the name-only card. */
export function CategoryImage({ picture, sizes }: { picture: CategoryPicture; sizes: string }) {
  const [failed, setFailed] = useState<string | null>(null);
  if (failed === picture.src) return null;
  return (
    <span className="relative block aspect-[4/3] w-full shrink-0 overflow-hidden border-b border-border bg-white">
      <Image
        src={picture.src}
        alt=""
        fill
        sizes={sizes}
        unoptimized={!picture.optimise}
        onError={() => setFailed(picture.src)}
        className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
      />
    </span>
  );
}
