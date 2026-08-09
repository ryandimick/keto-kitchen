/* ============================================================
   SHOPPING LIST
   Aggregates every ingredient the week needs, normalized so one item
   never splits across two lines, then partitions into buy / verify-supply
   / assumed-on-hand against the pantry audit.
   ============================================================ */
import type { Week, Away, Slot, Ingredient } from "../types";
import type { Aisle } from "./targets";
import { AISLES } from "./targets";
import { normalize, type Dim } from "./normalize";
import { rec, side, addon, snk, fbrk, fam } from "./macros";
import { mealKey } from "./travel";
import { mineByDay, svOf } from "./batch";
import { needsCheck } from "./pantry";

export interface ShoppingItem {
  aisle: Aisle;
  name: string;
  unit: string;
  dim: Dim;
  q: number;
  preps: Set<string>;
  key: string;
}

export interface ShoppingList {
  out: Partial<Record<Aisle, ShoppingItem[]>>;
  verify: ShoppingItem[];
  onhand: ShoppingItem[];
}

export function shoppingList(
  week: Week,
  away: Away,
  share: number,
  famCooks: boolean,
  pantry: Record<string, boolean>,
): ShoppingList {
  const mine = mineByDay(week, away);
  const isAway = (di: number, slot: Slot) => !!away[mealKey(di, slot)];

  const map: Record<string, ShoppingItem> = {};
  const push = (i: Ingredient, mult = 1) => {
    const nz = normalize(i);
    const k = `${nz.aisle}|${nz.name}|${nz.dim === "count" ? nz.unit : nz.dim}`;
    if (!map[k]) map[k] = { aisle: nz.aisle, name: nz.name, unit: nz.unit, dim: nz.dim, q: 0, preps: new Set(), key: k };
    map[k].q += nz.qty * mult;
    if (nz.prep) map[k].preps.add(nz.prep);
  };

  week.forEach((d, di) => {
    const sv = svOf(week, di, away, share, famCooks, mine);
    if (sv > 0 && d.dinner.id) {
      const r = rec(d.dinner.id);
      if (r) r.ing.forEach((i) => push(i, sv / r.servings));
      /* sides and add-ons are his plate — skip them when he's not at the table */
      if (!isAway(di, "dinner")) {
        d.dinner.sides.forEach((x) => {
          const s = side(x);
          if (s) s.ing.forEach((i) => push(i));
        });
        d.dinner.addons.forEach((x) => {
          const a = addon(x);
          if (a) a.ing.forEach((i) => push(i));
        });
      }
      const famSv = Math.max(0, sv - mine[di]);
      (d.dinner.family || []).forEach((f) => {
        const ff = fam(f);
        if (ff) ff.ing.forEach((i) => push(i, famSv));
      });
    }
    if (!isAway(di, "snack") && snk(d.snack)) snk(d.snack)!.ing.forEach((i) => push(i));
    /* standalone fast-breaks scale with the plate multiplier, same as dinners */
    if (!isAway(di, "fb") && d.fb.k === "fb" && fbrk(d.fb.id))
      fbrk(d.fb.id)!.ing.forEach((i) => push(i, d.pfb || 1));
  });

  const out: Partial<Record<Aisle, ShoppingItem[]>> = {},
    verify: ShoppingItem[] = [],
    onhand: ShoppingItem[] = [];
  Object.values(map).forEach((v) => {
    if (pantry[v.name]) {
      (needsCheck(v) ? verify : onhand).push(v);
    } else {
      (out[v.aisle] = out[v.aisle] || []).push(v);
    }
  });
  AISLES.forEach((a) => out[a] && out[a]!.sort((x, y) => x.name.localeCompare(y.name)));
  [verify, onhand].forEach((l) => l.sort((x, y) => x.name.localeCompare(y.name)));
  return { out, verify, onhand };
}
