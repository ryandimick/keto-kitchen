/* ============================================================
   PANTRY STAPLES — derived audit list + thresholds.
   Staples stay off the weekly list unless a week burns through an
   unusual amount, which surfaces them under "Verify supply".
   Thresholds are tiered — a flat threshold flagged 16 items a week.
   ============================================================ */
import type { Ingredient } from "../types";
import type { Dim } from "./normalize";
import { normalize } from "./normalize";
import { RECIPES } from "../data/recipes";
import { SIDES } from "../data/sides";
import { ADDONS } from "../data/addons";
import { SNACKS } from "../data/snacks";
import { FASTBREAKS } from "../data/fastbreaks";
import { STAPLE_DEFAULTS, BULK, JAR_UNITS } from "../data/pantry";

/** How much use in one week warrants checking the jar, by dimension. */
export function verifyThreshold(item: { dim: Dim; name: string; unit: string }): number {
  if (item.dim === "vol") return BULK.has(item.name) ? 48 : 9; // 1 cup vs 3 tbsp
  if (item.dim === "wt") return BULK.has(item.name) ? 16 : 4; // 1 lb vs 4 oz
  return JAR_UNITS.has(item.unit) ? 1 : 10; // one jar/can/tin, or ten loose units
}

export const needsCheck = (i: { dim: Dim; name: string; unit: string; q: number }): boolean =>
  i.q >= verifyThreshold(i);

/** Every Pantry/Spices item in the database, canonicalized — the audit list. */
export const STAPLE_CANDIDATES: { name: string; aisle: string }[] = (() => {
  const seen = new Map<string, string>();
  const eat = (arr: { ing?: Ingredient[] }[]) =>
    arr.forEach((x) =>
      (x.ing || []).forEach((i) => {
        if (i.a !== "Pantry" && i.a !== "Spices") return;
        const nz = normalize(i);
        if (!seen.has(nz.name)) seen.set(nz.name, nz.aisle);
      }),
    );
  eat(RECIPES);
  eat(SIDES);
  eat(ADDONS);
  eat(SNACKS);
  eat(FASTBREAKS);
  return [...seen.entries()]
    .map(([name, aisle]) => ({ name, aisle }))
    .sort((a, b) => a.aisle.localeCompare(b.aisle) || a.name.localeCompare(b.name));
})();

export const defaultPantry = (): Record<string, boolean> => {
  const o: Record<string, boolean> = {};
  STAPLE_CANDIDATES.forEach(({ name }) => {
    o[name] = STAPLE_DEFAULTS.includes(name);
  });
  return o;
};
