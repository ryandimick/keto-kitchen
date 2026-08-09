/* ============================================================
   TARGETS — the hard numbers the app exists to enforce.
   Ported verbatim from the prototype; do not "correct" these.
   ============================================================ */

/** Hard ceiling on net carbs, in grams. Never exceeded. */
export const CARB_CEILING = 25;

/** Protein floor, in grams — a floor to clear, not a number to hit exactly. */
export const PROTEIN_TARGET = 175;

/** Default daily calorie target. User-editable; driven by the weigh-in loop. */
export const CAL_TARGET = 2250;

/** His default share of each cooked batch. User-editable. */
export const DEFAULT_SHARE = 0.6;

/** Shopping-list aisle order. */
export const AISLES = [
  "Meat",
  "Seafood",
  "Produce",
  "Dairy",
  "Pantry",
  "Spices",
  "Family",
] as const;

export type Aisle = (typeof AISLES)[number];
