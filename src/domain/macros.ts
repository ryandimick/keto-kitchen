/* ============================================================
   Data lookups by id + macro arithmetic.
   Pure; the plate/fast-break macro builders operate on the runtime plan shape.
   ============================================================ */
import type { Recipe, Side, Addon, Snack, FastBreak, FamilyItem, Macros, Dinner, FbRef } from "../types";
import { RECIPES } from "../data/recipes";
import { SIDES } from "../data/sides";
import { ADDONS } from "../data/addons";
import { SNACKS } from "../data/snacks";
import { FASTBREAKS } from "../data/fastbreaks";
import { FAMILY } from "../data/family";

export const rec = (id: string | null | undefined): Recipe | undefined => RECIPES.find((r) => r.id === id);
export const side = (id: string): Side | undefined => SIDES.find((s) => s.id === id);
export const addon = (id: string): Addon | undefined => ADDONS.find((a) => a.id === id);
export const snk = (id: string): Snack | undefined => SNACKS.find((s) => s.id === id);
export const fbrk = (id: string): FastBreak | undefined => FASTBREAKS.find((f) => f.id === id);
export const fam = (id: string): FamilyItem | undefined => FAMILY.find((f) => f.id === id);

export const zero = (): Macros => ({ cal: 0, p: 0, c: 0, f: 0 });
export const add = (a: Macros, b: Macros): Macros => ({ cal: a.cal + b.cal, p: a.p + b.p, c: a.c + b.c, f: a.f + b.f });
export const scale = (m: Macros, k: number): Macros => ({ cal: m.cal * k, p: m.p * k, c: m.c * k, f: m.f * k });

/** Macros for a full dinner plate (recipe + sides + add-ons), scaled by the plate multiplier. */
export function plateMacros(d: Dinner): Macros {
  const r = rec(d.id);
  let m = r ? { ...r.m } : zero();
  d.sides.forEach((s) => {
    const x = side(s);
    if (x) m = add(m, x.m);
  });
  d.addons.forEach((a) => {
    const x = addon(a);
    if (x) m = add(m, x.m);
  });
  return scale(m, d.p || 1);
}

/** Macros for a fast-break — leftovers/fresh recipe or a standalone — scaled by its multiplier. */
export function fbMacros(fb: FbRef | undefined, p: number): Macros {
  if (!fb) return zero();
  const base =
    fb.k === "left" || fb.k === "rec"
      ? rec(fb.id)
        ? { ...rec(fb.id)!.m }
        : zero()
      : fbrk(fb.id)
        ? { ...fbrk(fb.id)!.m }
        : zero();
  return scale(base, p || 1);
}
