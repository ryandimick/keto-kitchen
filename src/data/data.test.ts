import { describe, it, expect } from "vitest";
import { RECIPES } from "./recipes";
import { SIDES } from "./sides";
import { ADDONS } from "./addons";
import { SNACKS } from "./snacks";
import { FASTBREAKS } from "./fastbreaks";
import { FAMILY } from "./family";
import { STAPLE_DEFAULTS } from "./pantry";
import { AISLES } from "../domain/targets";

const uniqueIds = (arr: { id: string }[]) => new Set(arr.map((x) => x.id)).size;

describe("data collections match the spec counts (Part 2)", () => {
  it("has the right number of each thing", () => {
    expect(RECIPES).toHaveLength(27);
    expect(SIDES).toHaveLength(12);
    expect(ADDONS).toHaveLength(12);
    expect(SNACKS).toHaveLength(9);
    expect(FASTBREAKS).toHaveLength(4);
    expect(FAMILY).toHaveLength(14);
  });

  it("draws dinners from 14 cuisines", () => {
    expect(new Set(RECIPES.map((r) => r.cuisine)).size).toBe(14);
  });

  it("tags exactly two recipes as the user's own", () => {
    expect(RECIPES.filter((r) => r.mine).length).toBe(2);
  });

  it("defaults 51 staples to on-hand", () => {
    expect(STAPLE_DEFAULTS).toHaveLength(51);
  });

  it("has unique ids within every collection", () => {
    expect(uniqueIds(RECIPES)).toBe(RECIPES.length);
    expect(uniqueIds(SIDES)).toBe(SIDES.length);
    expect(uniqueIds(ADDONS)).toBe(ADDONS.length);
    expect(uniqueIds(SNACKS)).toBe(SNACKS.length);
    expect(uniqueIds(FASTBREAKS)).toBe(FASTBREAKS.length);
    expect(uniqueIds(FAMILY)).toBe(FAMILY.length);
  });
});

describe("every ingredient is well-formed", () => {
  const all = [...RECIPES, ...SIDES, ...ADDONS, ...SNACKS, ...FASTBREAKS, ...FAMILY];

  it("only references known aisles", () => {
    const aisles = new Set<string>(AISLES);
    for (const item of all) {
      for (const ing of item.ing) {
        expect(aisles.has(ing.a), `${item.id}: unknown aisle "${ing.a}"`).toBe(true);
      }
    }
  });

  it("has a positive quantity and a name for every line", () => {
    for (const item of all) {
      for (const ing of item.ing) {
        expect(ing.q, `${item.id}: non-positive qty`).toBeGreaterThan(0);
        expect(ing.n.length, `${item.id}: empty ingredient name`).toBeGreaterThan(0);
      }
    }
  });
});
