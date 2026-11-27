import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PolicyPage } from "@/components/policies/PolicyPage";
import { paragraphs } from "@/services/site-content";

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
});
