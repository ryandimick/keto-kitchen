/* ============================================================
   FUZZ / PROPERTY GATE  (CLAUDE.md Part 5)
   Reconstructed from the spec — no original harness existed.
   Generates >=1000 weeks across three travel modes and asserts every
   invariant for every day. This is the CI gate; it matters more than
   any framework choice here.
   ============================================================ */
import { describe, it, expect } from "vitest";
import { generateWeek, regenerateDay, activeMin, totalMin, WEEKNIGHT_WALL_CAP } from "./generate";
import { dayMacros, mealsAway, mealKey, awaySet } from "./travel";
import { rec } from "./macros";
import { CARB_CEILING, PROTEIN_TARGET } from "./targets";
import type { Week, Away, Slot } from "../types";

const SEEDS = 400; // × 3 modes = 1200 weeks, well over the 1000 floor
const EPS = 1e-6;
const SLOTS: Slot[] = ["fb", "snack", "dinner"];

/** A deterministic, non-empty trip derived from the seed. */
function seededTrip(seed: number): Away {
  const fromDay = 1 + (seed % 4); // Mon..Thu
  const toDay = Math.min(6, fromDay + 1 + (seed % 3)); // 1–3 days later
  const fromSlot = SLOTS[seed % 3];
  const toSlot = SLOTS[(seed >> 2) % 3];
  return awaySet(fromDay, fromSlot, toDay, toSlot);
}

interface Mode {
  name: string;
  away: (seed: number) => Away;
  famCooks: boolean;
}
const MODES: Mode[] = [
  { name: "no-travel", away: () => ({}), famCooks: true },
  { name: "travel+family-cooks", away: seededTrip, famCooks: true },
  { name: "travel+nobody-cooks", away: seededTrip, famCooks: false },
];

/** Assert every Part-5 invariant for one fully-built week. */
function assertWeekValid(week: Week, away: Away, famCooks: boolean, calTarget: number, label: string) {
  // --- no dish repeats within a week ---
  const ids = week.map((d) => d.dinner.id).filter((x): x is string => !!x);
  expect(new Set(ids).size, `${label}: a dish repeats within the week`).toBe(ids.length);

  // --- no two adjacent cooked days share a cuisine ---
  for (let i = 1; i < week.length; i++) {
    const a = rec(week[i - 1].dinner.id),
      b = rec(week[i].dinner.id);
    if (a && b) expect(a.cuisine === b.cuisine, `${label}: adjacent cuisine ${a.cuisine} on days ${i - 1},${i}`).toBe(false);
  }

  const claims: Record<string, number> = {};
  week.forEach((d, di) => {
    // --- away-and-not-cooked nights have dinner.id === null ---
    if (away[mealKey(di, "dinner")] && !famCooks) {
      expect(d.dinner.id, `${label}: away+no-cook day ${di} should have null dinner`).toBeNull();
    }

    // --- every leftover fast-break references a valid earlier cook ---
    // Only meals he's actually home for count: the generator (and staleWarnings)
    // ignore leftover references on away fast-break slots — he never eats them.
    if (d.fb.k === "left" && !away[mealKey(di, "fb")]) {
      claims[d.fb.id] = (claims[d.fb.id] || 0) + 1;
      let src = -1;
      for (let j = di - 1; j >= 0; j--)
        if (week[j].dinner.id && week[j].dinner.id === d.fb.id) {
          src = j;
          break;
        }
      expect(src, `${label}: leftover "${d.fb.id}" on day ${di} has no prior cook`).toBeGreaterThanOrEqual(0);
      expect(di - src, `${label}: leftover on day ${di} is >3 days old`).toBeLessThanOrEqual(3);
      const cookedSrc = !(away[mealKey(src, "dinner")] && !famCooks) && week[src].dinner.id != null;
      expect(cookedSrc, `${label}: leftover on day ${di} chains from an uncooked night ${src}`).toBe(true);
      const sr = rec(week[src].dinner.id);
      expect(!!sr && !sr.noLeftover, `${label}: leftover chains from a no-leftover dish`).toBe(true);
    }
  });

  // --- a dish may be claimed as leftovers at most twice ---
  Object.entries(claims).forEach(([id, c]) =>
    expect(c, `${label}: "${id}" claimed as leftovers ${c}×`).toBeLessThanOrEqual(2),
  );

  week.forEach((d, di) => {
    const r = rec(d.dinner.id);
    // --- weeknight dishes respect BOTH activeMin and totalMin caps ---
    if (r) {
      const weekend = di === 0 || di === 6;
      if (!weekend) {
        expect(activeMin(r) <= 45, `${label}: weeknight ${r.id} active "${r.active}" > 45`).toBe(true);
        expect(totalMin(r) <= WEEKNIGHT_WALL_CAP, `${label}: weeknight ${r.id} total "${r.time}" > ${WEEKNIGHT_WALL_CAP}`).toBe(true);
      }
    }

    // --- macro guarantees ---
    const n = 3 - mealsAway(away, di);
    if (n <= 0) return; // fully away — nothing to hit
    const m = dayMacros(d, away, di);
    // The absolute hard ceilings — "never exceeded" (CLAUDE.md Part 1) — hold on
    // every present day. The SCALED ceiling is only a solver target: on a reduced
    // day whose single dish already exceeds it, solveDay can't fit it and the day
    // ships as-is, still well under the absolute ceiling.
    expect(m.c <= CARB_CEILING + EPS, `${label}: day ${di} net carbs ${m.c.toFixed(1)} > ${CARB_CEILING}`).toBe(true);
    expect(m.cal <= calTarget * 1.12 + EPS, `${label}: day ${di} calories ${m.cal.toFixed(0)} > ${(calTarget * 1.12).toFixed(0)}`).toBe(true);
    // Protein floor is a hard guarantee only on fully-home days; on travel-reduced
    // days a carb/calorie-capped meal can't always reach 175/3 g and solveDay ships
    // its best effort. (Decision recorded in memory/regenerate-autorepair.md.)
    if (n === 3) {
      expect(m.p >= PROTEIN_TARGET - EPS, `${label}: full day ${di} protein ${m.p.toFixed(1)} < floor ${PROTEIN_TARGET}`).toBe(true);
    }
  });
}

describe("generator holds every invariant across 1200 weeks", () => {
  for (const mode of MODES) {
    it(`mode: ${mode.name}`, () => {
      for (let seed = 1; seed <= SEEDS; seed++) {
        const away = mode.away(seed);
        const calTarget = 2000 + (seed % 6) * 100; // 2000–2500
        const lastSeen: Record<string, number> = seed % 3 === 0 ? { carnitas: 1, greencurry: 2, ribeye: 3 } : {};
        const week = generateWeek(seed, lastSeen, calTarget, away, mode.famCooks);
        assertWeekValid(week, away, mode.famCooks, calTarget, `${mode.name} seed ${seed}`);
      }
    });
  }
});

describe("rerolling a day leaves the week valid (auto-repair)", () => {
  for (const mode of MODES) {
    it(`mode: ${mode.name}`, () => {
      const seeds = mode.name === "no-travel" ? 120 : 60;
      for (let seed = 1; seed <= seeds; seed++) {
        const calTarget = 2250;
        const away = mode.away(seed);
        const week = generateWeek(seed, {}, calTarget, away, mode.famCooks);
        for (let i = 0; i < 7; i++) {
          // regenerateDay now returns the whole week, repairing any leftover chain
          // broken by the reroll — so no dangling leftover may survive.
          const rerolled: Week = regenerateDay(week, i, seed * 13 + i, calTarget, away, mode.famCooks);
          assertWeekValid(rerolled, away, mode.famCooks, calTarget, `reroll ${mode.name} seed ${seed} day ${i}`);
        }
      }
    });
  }
});
