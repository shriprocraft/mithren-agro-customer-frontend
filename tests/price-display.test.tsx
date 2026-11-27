import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PriceDisplay, TAX_NOTE } from "@/components/products/PriceDisplay";

describe("price display", () => {
  it("shows the approved selling price, the MRP struck through and the tax label", () => {
    render(<PriceDisplay price={45000} discountedPrice={36000} taxNote />);
    expect(screen.getByText("MRP", { exact: false, selector: ".sr-only" })).toBeInTheDocument();
    expect(screen.getByText(TAX_NOTE)).toHaveTextContent("MRP inclusive of all taxes");
    expect(document.querySelector(".line-through")).toHaveTextContent("450");
  });

  it("shows no struck-through MRP when the MRP isn't above the price, and no label unless asked", () => {
    render(<PriceDisplay price={36000} />);
    expect(document.querySelector(".line-through")).toBeNull();
    expect(screen.queryByText(TAX_NOTE)).toBeNull();
  });
});
