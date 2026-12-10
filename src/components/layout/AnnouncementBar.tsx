import { Sprout } from "lucide-react";
import { Container } from "@/components/layout/Container";

/** The built-in message. Deliberately makes no delivery, pricing or freshness promises (scope §2.1, §4.1). */
export const DEFAULT_ANNOUNCEMENT = "Produce, pantry staples, farm supplies and apparel from independent sellers.";

// A thin, secondary strip as in the reference, always the first thing on the page (the homepage hero
// starts directly under it). The message comes from the Super Admin (a running announcement, else the saved
// strip text) and falls back to the built-in one. The whole message shows at every width and wraps on small
// phones.
export function AnnouncementBar({ message }: { message?: string | null }) {
  return (
    <div className="bg-linear-to-r from-band via-band to-[color-mix(in_oklab,var(--band),var(--primary)_8%)] text-secondary-foreground">
      <Container className="flex min-h-7 items-center justify-center gap-1.5 py-1 text-center text-[0.6875rem] leading-snug text-balance xl:min-h-[1.875rem] xl:text-xs">
        <Sprout className="hidden size-3.5 shrink-0 sm:block" aria-hidden="true" />
        <p>{message || DEFAULT_ANNOUNCEMENT}</p>
      </Container>
    </div>
  );
}
