import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AnnouncementBar, DEFAULT_ANNOUNCEMENT } from "@/components/layout/AnnouncementBar";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { PolicyPage } from "@/components/policies/PolicyPage";
import { announcementMessage, paragraphs, type SiteContent } from "@/services/site-content";

const site = (over: Partial<SiteContent> = {}): SiteContent => ({
  pages: [],
  faqs: [],
  support: { support_email: null, support_phone: null, address: null, hours: null },
  announcements: [],
  ...over,
});
const text = { announcement_bar: null, footer_about: null, support_intro: null, contact_intro: null };

describe("content published in the Super Admin Portal", () => {
  it("replaces a policy page's built-in draft with the published version", () => {
    render(
      <PolicyPage href="/shipping-policy" title="Shipping Policy" summary="Built-in summary" sections={[{ id: "a", title: "Built-in section", content: "x" }]}
        managed={{ slug: "shipping-policy", title: "Shipping Policy", body: "We ship within 2 days.\n\nCourier orders: 7 working days.", version: 3, updated_at: "2026-11-27T10:00:00Z" }} />,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Shipping Policy" })).toBeInTheDocument();
    expect(screen.getByText("We ship within 2 days.")).toBeInTheDocument();
    expect(screen.getByText("Courier orders: 7 working days.")).toBeInTheDocument();
    expect(screen.queryByText("Draft for legal review.")).toBeNull();
    expect(screen.queryByText("Built-in section", { exact: false })).toBeNull();
  });

  it("keeps the built-in text when nothing is published", () => {
    render(<PolicyPage href="/shipping-policy" title="Shipping Policy" summary="Built-in summary" sections={[{ id: "a", title: "Built-in section", content: "x" }]} managed={null} />);
    expect(screen.getByText("Draft for legal review.")).toBeInTheDocument();
  });

  it("splits text into paragraphs on blank lines", () => {
    expect(paragraphs("One\n\n  Two  \n\n\nThree")).toEqual(["One", "Two", "Three"]);
  });

  it("shows a running announcement, else the saved strip text, else the built-in message", () => {
    expect(announcementMessage(null)).toBeNull();
    expect(announcementMessage(site({ text: { ...text, announcement_bar: "Fresh from local farms" } }))).toBe("Fresh from local farms");
    expect(
      announcementMessage(site({ text: { ...text, announcement_bar: "Strip" }, announcements: [{ message: "Weekend delivery", ends_at: "2026-12-12T00:00:00Z" }] })),
    ).toBe("Weekend delivery");
    expect(announcementMessage(site())).toBeNull(); // an API without storefront text
    const { rerender } = render(<AnnouncementBar message={null} />);
    expect(screen.getByText(DEFAULT_ANNOUNCEMENT)).toBeInTheDocument();
    rerender(<AnnouncementBar message="Weekend delivery" />);
    expect(screen.getByText("Weekend delivery")).toBeInTheDocument();
  });

  it("opens the saved support number from the footer's WhatsApp icon", () => {
    render(<SiteFooter whatsapp="919876543210" />);
    expect(screen.getByRole("link", { name: /^WhatsApp/ })).toHaveAttribute("href", expect.stringContaining("https://wa.me/919876543210"));
  });

  it("links the footer's icons to Mithren Agro's own accounts, in a new tab", () => {
    render(<SiteFooter />);
    for (const [name, href] of [
      ["WhatsApp", "https://wa.me/917010580848"],
      ["Instagram", "https://www.instagram.com/mithrenagro/"],
      ["YouTube", "https://www.youtube.com/@MithrenAgro"],
      ["LinkedIn", "https://www.linkedin.com/in/mithren-agro-79a0a5450/"],
      ["Facebook", "https://www.facebook.com/profile.php?id=61596656160650"],
    ]) {
      const link = screen.getByRole("link", { name: new RegExp(`^${name}`) });
      expect(link).toHaveAttribute("href", href);
      expect(link).toHaveAttribute("target", "_blank");
    }
  });
});
