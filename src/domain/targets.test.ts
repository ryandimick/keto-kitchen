import { describe, it, expect } from "vitest";
import { CARB_CEILING, PROTEIN_TARGET, CAL_TARGET, DEFAULT_SHARE, AISLES } from "./targets";

describe("targets", () => {
  it("holds the hard numeric targets from the spec", () => {
    expect(CARB_CEILING).toBe(25);
    expect(PROTEIN_TARGET).toBe(175);
    expect(CAL_TARGET).toBe(2250);
    expect(DEFAULT_SHARE).toBe(0.6);
  });

  it("orders aisles the way the shopping list expects", () => {
    expect(AISLES).toEqual(["Meat", "Seafood", "Produce", "Dairy", "Pantry", "Spices", "Family"]);
  });
});
