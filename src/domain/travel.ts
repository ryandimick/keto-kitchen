/* ============================================================
   Travel is meal-level, not day-level. Meals are indexed in order
   (dayIdx*3 + slotIdx) so a trip is a contiguous span of meal slots.
   ============================================================ */
import type { Away, Slot, Day, Macros } from "../types";
import { fbMacros, snk, plateMacros, add, zero } from "./macros";

export const SLOTS: Slot[] = ["fb", "snack", "dinner"];
export const SLOT_LABEL: Record<Slot, string> = { fb: "11am", snack: "2:30pm", dinner: "dinner" };

export const mealIndex = (dayIdx: number, slot: Slot): number => dayIdx * 3 + SLOTS.indexOf(slot);
export const mealKey = (dayIdx: number, slot: Slot): string => `${dayIdx}:${slot}`;

/** The set of meal keys covered by a trip from one meal slot to another. */
export function awaySet(fromDay: number, fromSlot: Slot, toDay: number, toSlot: Slot): Away {
  const a = mealIndex(fromDay, fromSlot),
    b = mealIndex(toDay, toSlot);
  const o: Away = {};
  if (b < a) return o;
  for (let n = a; n <= b; n++) o[mealKey(Math.floor(n / 3), SLOTS[n % 3])] = true;
  return o;
}

/** Macros as planned, skipping any meal he's away for. */
export function dayMacros(d: Day, away: Away, di?: number): Macros {
  const gone = (slot: Slot) => away && di !== undefined && away[mealKey(di, slot)];
  let m = gone("fb") ? zero() : fbMacros(d.fb, d.pfb);
  const s = snk(d.snack);
  if (s && !gone("snack")) m = add(m, s.m);
  if (!gone("dinner")) m = add(m, plateMacros(d.dinner));
  return m;
}

export const mealsAway = (away: Away, di: number): number =>
  SLOTS.filter((sl) => away[mealKey(di, sl)]).length;
