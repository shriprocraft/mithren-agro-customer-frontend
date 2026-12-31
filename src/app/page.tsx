import { Suspense } from "react";
import { HomeContent } from "@/components/home/HomeContent";
import { HomeSkeleton } from "@/components/home/HomeSkeleton";
import { siteConfig, socialLinks } from "@/config/site";

// Tells search engines which social accounts are Mithren Agro's own (WhatsApp is a chat link, not a profile).
// "<" is escaped so the JSON can never close the script tag.
const organization = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: siteConfig.name,
  url: siteConfig.url,
  logo: `${siteConfig.url}/images/mithren-agro-logo.png`,
  sameAs: socialLinks.filter((link) => link.platform !== "whatsapp").map((link) => link.href),
};

// The data comes live from the backend on every request, so it loads inside this boundary: the page
// streams with a loading state instead of blocking navigation.
export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organization).replace(/</g, "\\u003c") }} />
      <Suspense fallback={<HomeSkeleton />}>
        <HomeContent />
      </Suspense>
    </>
  );
}
