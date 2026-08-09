/* ============================================================
   Batch sizing. `mineByDay` = his dinner portion plus every leftover
   portion attributed back to that batch (attribution walks backward to
   the most recent prior cook of the dish). `svOf` turns that into how
   many servings to actually cook.
   ============================================================ */
import type { Week, Away, Slot } from "../types";
import { mealKey } from "./travel";
import { rec } from "./macros";

/** Servings HE pulls from each day's batch (dinner portion + leftovers attributed back). */
export function mineByDay(week: Week, away: Away): number[] {
  const m = week.map((d, i) => (!d.dinner.id || away[mealKey(i, "dinner")] ? 0 : d.dinner.p || 1));
  week.forEach((d, i) => {
    if (d.fb.k !== "left" || away[mealKey(i, "fb")]) return;
    for (let j = i - 1; j >= 0; j--)
      if (week[j].dinner.id && week[j].dinner.id === d.fb.id) {
        m[j] += d.pfb || 1;
        break;
      }
  });
  return m;
}

/**
 * How many servings to cook for day `i`:
 *   svLock            -> the manual override
 *   no dinner id      -> 0 (no meal scheduled)
 *   away & !famCooks  -> 0 (nobody's eating it)
 *   mine == 0         -> 2 (family only)
 *   else              -> ceil(mine / share)
 */
export function svOf(
  week: Week,
  i: number,
  away: Away,
  share: number,
  famCooks: boolean,
  mine: number[],
): number {
  const dinner = week[i].dinner;
  if (!dinner.id) return 0;
  if (dinner.svLock !== undefined) return dinner.svLock;
  const cooksOn = !(away[mealKey(i, "dinner")] && !famCooks);
  if (!cooksOn) return 0;
  if (mine[i] === 0) return 2;
  return Math.max(1, Math.ceil(mine[i] / share));
}

export interface Use {
  day: string;
  slot: string;
  q: number;
}

/** For each day's batch, the meals that pull from it (this dinner + any later leftovers). */
export function usesByDay(week: Week): Use[][] {
  const u: Use[][] = week.map((d) => [{ day: d.day, slot: "dinner", q: d.dinner.p || 1 }]);
  week.forEach((d, i) => {
    if (d.fb.k !== "left") return;
    for (let j = i - 1; j >= 0; j--)
      if (week[j].dinner.id && week[j].dinner.id === d.fb.id) {
        u[j].push({ day: d.day, slot: "11am", q: d.pfb || 1 });
        break;
      }
  });
  return u;
}

/** Fast-breaks now pointing at food that's too old, or at a dinner nobody cooks. */
export function staleWarnings(week: Week, away: Away, share: number, famCooks: boolean): Record<number, string> {
  const mine = mineByDay(week, away);
  const isAway = (i: number, slot: Slot) => !!away[mealKey(i, slot)];
  const w: Record<number, string> = {};
  week.forEach((d, i) => {
    if (d.fb.k !== "left" || isAway(i, "fb")) return;
    let src = -1;
    for (let j = i - 1; j >= 0; j--)
      if (week[j].dinner.id && week[j].dinner.id === d.fb.id) {
        src = j;
        break;
      }
    if (src < 0) return;
    if (svOf(week, src, away, share, famCooks, mine) === 0)
      w[i] = `Nobody cooks ${rec(d.fb.id)!.name} on ${week[src].day} — pick something else.`;
    else if (i - src > 3) w[i] = `Those leftovers would be ${i - src} days old by ${d.day}. Cook fresh or use a standalone.`;
  });
  return w;
}
