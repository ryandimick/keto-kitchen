import { describe, it, expect } from "vitest";
import { normalize, pretty, plural } from "./normalize";
import { shoppingList } from "./shopping";
import { generateWeek } from "./generate";
import { AISLES, type Aisle } from "./targets";

const n = (nm: string, u = "", q = 1, a: Aisle = "Produce") => normalize({ q, u, n: nm, a });

describe("normalize canonicalizes name variants", () => {
  it("collapses aliases to one canonical entry", () => {
    expect(n("boneless pork shoulder", "lb", 1, "Meat").name).toBe("pork shoulder");
    expect(n("pork shoulder, sliced thin", "lb", 1, "Meat").name).toBe("pork shoulder");
    expect(n("limes").name).toBe("lime");
    expect(n("lemons").name).toBe("lemon");
    expect(n("large eggs", "", 1, "Dairy").name).toBe("eggs");
    expect(n("boneless skinless chicken thighs", "lb", 1, "Meat").name).toBe("boneless chicken thighs");
  });

  it("collapses every salt variant to the same canonical name", () => {
    for (const v of ["salt", "coarse salt", "kosher salt"])
      expect(n(v, "tsp", 1, "Spices").name).toBe("salt (kosher or coarse)");
  });

  it("keeps prep detail as a separate note", () => {
    expect(n("pork shoulder, sliced thin", "lb", 1, "Meat").prep).toBe("sliced thin");
    expect(n("orange (zest only)").prep).toBe("zest only");
    expect(n("boneless pork shoulder", "lb", 1, "Meat").prep).toBeNull();
  });
});

describe("unit conversion + cross-dimension bridges", () => {
  it("collapses volumes to tsp and weights to oz", () => {
    const c = normalize({ q: 2, u: "cup", n: "olive oil", a: "Pantry" });
    expect([c.dim, c.unit, c.qty]).toEqual(["vol", "tsp", 96]);
    const w = normalize({ q: 1, u: "lb", n: "pork shoulder", a: "Meat" });
    expect([w.dim, w.unit, w.qty]).toEqual(["wt", "oz", 16]);
  });

  it("bridges bacon slices to weight and garlic heads to cloves", () => {
    const bacon = normalize({ q: 8, u: "slices", n: "bacon", a: "Meat" });
    expect([bacon.unit, bacon.qty]).toEqual(["oz", 8]); // 8 slices × 1/16 lb = 0.5 lb = 8 oz
    const garlic = normalize({ q: 1, u: "head", n: "garlic", a: "Produce" });
    expect([garlic.unit, garlic.qty]).toEqual(["clove", 12]);
  });

  it("round-trips normalize -> pretty back to store units", () => {
    const rt = (q: number, u: string) => {
      const z = normalize({ q, u, n: "olive oil", a: "Pantry" });
      return pretty(z.qty, z.unit, z.dim, z.name);
    };
    expect(rt(2, "cup")).toEqual([2, "cups", "olive oil"]);
    expect(rt(3, "tbsp")).toEqual([3, "tbsp", "olive oil"]);
    const w = normalize({ q: 1, u: "lb", n: "pork shoulder", a: "Meat" });
    expect(pretty(w.qty, w.unit, w.dim, w.name)).toEqual([1, "lb", "pork shoulder"]);
  });
});

describe("pluralization", () => {
  it("pluralizes bare-count names", () => {
    expect(plural("lime", 2)).toBe("limes");
    expect(plural("tomato", 3)).toBe("tomatoes");
    expect(plural("beef stick (no sugar added)", 2)).toBe("beef sticks (no sugar added)");
    expect(plural("lime", 1)).toBe("lime");
  });

  it("never double-pluralizes an already-plural name", () => {
    expect(plural("eggs", 3)).toBe("eggs");
    expect(plural("mushrooms", 2)).toBe("mushrooms");
    expect(plural("limes", 2)).toBe("limes");
  });
});

describe("aggregated shopping list never splits one item across two lines", () => {
  it("merges salt and garlic to a single line each", () => {
    // pantry = {} means nothing is assumed on hand, so everything lands on the buy list
    const week = generateWeek(42);
    const { out, verify, onhand } = shoppingList(week, {}, 0.6, true, {});
    const all = [...Object.values(out).flat(), ...verify, ...onhand];
    const count = (nm: string) => all.filter((i) => i.name === nm).length;
    expect(count("salt (kosher or coarse)")).toBeLessThanOrEqual(1);
    expect(count("garlic")).toBeLessThanOrEqual(1);
  });

  it("has no duplicate (name, dimension) within an aisle", () => {
    for (let seed = 1; seed <= 30; seed++) {
      const { out } = shoppingList(generateWeek(seed), {}, 0.6, true, {});
      for (const aisle of AISLES) {
        const items = out[aisle] || [];
        const keys = items.map((i) => `${i.name}|${i.dim === "count" ? i.unit : i.dim}`);
        expect(new Set(keys).size, `seed ${seed} aisle ${aisle}`).toBe(keys.length);
      }
    }
  });
});
