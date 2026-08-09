/* ============================================================
   INGREDIENT NORMALIZATION
   The shopping list must never split one item across two lines
   because of plurals, unit choice, or how it gets cut.
   Ported verbatim from the prototype — CANON/BRIDGE are machine-checked
   against the source in normalize.test.ts.
   ============================================================ */
import type { Ingredient } from "../types";
import type { Aisle } from "./targets";
import { UNIT_ALIAS, VOL, WT, round } from "./units";

export type Dim = "count" | "vol" | "wt";

export interface NormalizedIngredient {
  aisle: Aisle;
  name: string;
  unit: string;
  qty: number;
  dim: Dim;
  prep: string | null;
}

/* raw name -> canonical name, plus the prep detail we don't want to lose */
const CANON: Record<string, string[]> = {
  // meat: buy the cut, cut it however the recipe wants
  "boneless pork shoulder": ["pork shoulder"],
  "pork shoulder, cut in 1.5-inch cubes": ["pork shoulder", "cubed"],
  "pork shoulder, sliced thin": ["pork shoulder", "sliced thin"],
  "boneless skinless chicken thighs": ["boneless chicken thighs"],
  "chicken breast, sliced": ["chicken breast", "sliced"],
  "beef sirloin or chuck, sliced thin": ["beef sirloin", "sliced thin"],
  "beef sirloin or ribeye, cubed": ["beef sirloin", "cubed"],
  "beef sirloin, cut in 1-inch cubes": ["beef sirloin", "cubed"],
  "lamb shoulder or leg, sliced thin": ["lamb shoulder", "sliced thin"],
  "beef sticks (no sugar added)": ["beef stick (no sugar added)"],
  "provolone or cheddar": ["cheddar"],
  "sharp cheddar": ["cheddar"],
  // produce plurals
  limes: ["lime"],
  lemons: ["lemon"],
  jalapeños: ["jalapeño"],
  "red onions": ["red onion"],
  "orange (zest only)": ["orange", "zest only"],
  "Thai chilies": ["Thai chili"],
  "habanero peppers": ["habanero pepper"],
  "poblano peppers": ["poblano pepper"],
  "serrano peppers": ["serrano pepper"],
  "roma tomatoes": ["tomato"],
  "tomatoes, husked": ["tomatillo"],
  "tomatillos, husked": ["tomatillo"],
  "cremini mushrooms": ["mushrooms"],
  "flat-leaf parsley": ["parsley"],
  "parsley or cilantro": ["cilantro"],
  "fresh dill or parsley": ["fresh dill"],
  "Thai or holy basil": ["Thai basil"],
  "butter lettuce": ["lettuce (butter or red leaf)"],
  "butter or red leaf lettuce": ["lettuce (butter or red leaf)"],
  "red leaf lettuce": ["lettuce (butter or red leaf)"],
  "red leaf or butter lettuce": ["lettuce (butter or red leaf)"],
  "broccoli florets": ["broccoli"],
  // dairy
  "large eggs": ["eggs"],
  "full-fat plain yogurt": ["full-fat Greek yogurt"],
  "cotija or queso fresco": ["cotija"],
  "Mexican crema or sour cream": ["Mexican crema"],
  // pantry
  "tuna pouches": ["tuna pouch"],
  "cane or white vinegar": ["white vinegar"],
  "Shaoxing wine or dry sherry": ["Shaoxing wine"],
  "beef tallow or avocado oil": ["avocado oil"],
  // spices
  "coarse salt": ["salt (kosher or coarse)"],
  "kosher salt": ["salt (kosher or coarse)"],
  salt: ["salt (kosher or coarse)"],
  "coarse black pepper": ["black pepper"],
  "coarse black pepper (16 mesh)": ["black pepper", "16 mesh"],
  "ground cumin": ["cumin"],
  "fresh ginger or galangal": ["fresh ginger"],
};

interface Bridge {
  to: string;
  from: Record<string, number>;
}

/* cross-dimension bridges: how many of the source unit make one target unit */
const BRIDGE: Record<string, Bridge> = {
  bacon: { to: "lb", from: { slice: 1 / 16 } }, // a slice is about an ounce
  garlic: { to: "clove", from: { head: 12 } },
  "baby spinach": { to: "oz", from: { cup: 1 } }, // a cup of loose leaf is about an ounce
  "green beans": { to: "lb", from: { cup: 0.25 } },
  "salsa verde": { to: "cup", from: { jar: 2 } },
  "achiote (annatto) paste": { to: "oz", from: { tbsp: 0.5 } },
  "bone-in skin-on chicken thighs": { to: "lb", from: { "": 0.375 } },
  cheddar: { to: "oz", from: { slice: 1 } },
  "dill pickles": { to: "jar", from: { "": 0.1 } },
};

export function normalize(i: Ingredient): NormalizedIngredient {
  const [name, prep] = CANON[i.n] ?? [i.n, null];
  let unit = UNIT_ALIAS[i.u] ?? i.u;
  let qty = i.q;
  const b = BRIDGE[name];
  if (b && unit !== b.to && b.from[unit] !== undefined) {
    qty = qty * b.from[unit];
    unit = b.to;
  }
  // collapse compatible measuring units to a base so they can be summed
  let dim: Dim = "count";
  if (VOL[unit] !== undefined) {
    qty *= VOL[unit];
    unit = "tsp";
    dim = "vol";
  } else if (WT[unit] !== undefined) {
    qty *= WT[unit];
    unit = "oz";
    dim = "wt";
  }
  return { aisle: i.a, name, unit, qty, dim, prep: prep ?? null };
}

export function plural(name: string, q: number): string {
  if (q <= 1) return name;
  const head = name.split(" (")[0],
    tail = name.includes(" (") ? name.slice(head.length) : "";
  if (/s$/.test(head)) return name; // already plural — leave it alone
  if (/(x|ch|sh)$/.test(head)) return head + "es" + tail;
  if (/o$/.test(head)) return head + "es" + tail;
  if (/y$/.test(head) && !/[aeiou]y$/.test(head)) return head.slice(0, -1) + "ies" + tail;
  return head + "s" + tail;
}

/** Scale a summed total back up to whatever unit reads best in a store aisle. */
export function pretty(qty: number, unit: string, dim: Dim, name: string): [number, string, string] {
  if (dim === "vol") {
    if (qty >= 24) {
      const c = round(qty / 48, 0.25);
      return [c, c > 1 ? "cups" : "cup", name];
    }
    if (qty >= 3) return [round(qty / 3, 0.5), "tbsp", name];
    return [round(qty, 0.25), "tsp", name];
  }
  if (dim === "wt") {
    if (qty >= 16) return [round(qty / 16, 0.25), "lb", name];
    return [round(qty, 1), "oz", name];
  }
  // countable: garlic reads better in heads, and bare counts pluralize the name
  if (name === "garlic" && unit === "clove") {
    const heads = Math.ceil(qty / 12);
    return [heads, heads > 1 ? "heads" : "head", `garlic (about ${Math.round(qty)} cloves)`];
  }
  const q = round(qty, 0.25);
  if (!unit) return [q, "", plural(name, q)];
  return [q, q > 1 && !unit.endsWith("s") ? unit + "s" : unit, name];
}
