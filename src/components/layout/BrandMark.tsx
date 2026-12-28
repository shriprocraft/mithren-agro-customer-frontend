import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

// The final logo, supplied by the owner on 28 Dec 2026 (docs/reference/Mithren_Logo_01.png): the web file is that
// artwork with only its empty transparent margin trimmed. The height comes from `className` and the width follows
// the file's own aspect ratio.
const LOGO = { src: "/images/mithren-agro-logo.png", width: 1200, height: 643 };

export function BrandMark({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn(
        "relative inline-block shrink-0 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        className,
      )}
      style={{ aspectRatio: `${LOGO.width} / ${LOGO.height}` }}
    >
      <Image
        src={LOGO.src}
        alt={`${siteConfig.legalName} home`}
        width={LOGO.width}
        height={LOGO.height}
        sizes="240px"
        loading="eager"
        className="size-full object-contain"
      />
    </Link>
  );
}
