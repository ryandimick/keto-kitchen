/* ============================================================
   Shared data + domain types.
   These describe the shape of the hand-authored data exactly as
   it exists in the prototype — macros are reviewed estimates, not
   computed. Do not add fields the data doesn't have.
   ============================================================ */
import type { Aisle } from "./domain/targets";

export interface Macros {
  cal: number;
  p: number;
  c: number;
  f: number;
}

/** A raw recipe ingredient. Free text by design; the normalize layer canonicalizes it. */
export interface Ingredient {
  /** quantity */
  q: number;
  /** unit ("" for bare counts) */
  u: string;
  /** name as written in the recipe */
  n: string;
  /** aisle */
  a: Aisle;
}

export interface Recipe {
  id: string;
  name: string;
  sub: string;
  cuisine: string;
  time: string;
  active: string;
  servings: number;
  /** the user's own recipe — renders a badge */
  mine?: boolean;
  /** cook only what's eaten tonight; never chained as leftovers */
  noLeftover?: boolean;
  m: Macros;
  ing: Ingredient[];
  steps: string[];
  notes: string;
  leftover: string;
}

export interface Side {
  id: string;
  n: string;
  m: Macros;
  how: string;
  ing: Ingredient[];
}

export interface Addon {
  id: string;
  n: string;
  /** serving hint, e.g. "1 oz" */
  s: string;
  m: Macros;
  ing: Ingredient[];
}

export interface Snack {
  id: string;
  n: string;
  m: Macros;
  ing: Ingredient[];
}

export interface FastBreak {
  id: string;
  n: string;
  m: Macros;
  how: string;
  ing: Ingredient[];
}

/** Carb vehicles the family eats alongside his plate — hit the list, never his macros. */
export interface FamilyItem {
  id: string;
  n: string;
  ing: Ingredient[];
}

/* ============================================================
   Runtime plan shape — what the generator produces and the UI edits.
   ============================================================ */

export type Slot = "fb" | "snack" | "dinner";

/** Where a fast-break comes from: a prior dinner's leftovers, a standalone, or a fresh cook. */
export type FbKind = "left" | "fb" | "rec";
export interface FbRef {
  k: FbKind;
  id: string;
}

export interface Dinner {
  /** null when nothing is cooked (away and family isn't following the plan) */
  id: string | null;
  /** plate multiplier */
  p: number;
  sides: string[];
  addons: string[];
  family: string[];
  /** manual override of the batch serving count */
  svLock?: number;
  /** marks a skipped (away, no-cook) dinner */
  skip?: boolean;
}

export interface Day {
  day: string;
  fb: FbRef;
  /** fast-break plate multiplier */
  pfb: number;
  snack: string;
  dinner: Dinner;
}

export type Week = Day[];

/** Meals he's away for, keyed `"${dayIdx}:${slot}"`. */
export type Away = Record<string, boolean>;

/** Which meals he's home for on a given day — targets scale to these. */
export interface Present {
  fb: boolean;
  snack: boolean;
  dinner: boolean;
}
