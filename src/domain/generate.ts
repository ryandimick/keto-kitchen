/* ============================================================
   PLAN GENERATION
   Builds a week from the database: batch cook up front, leftovers
   chained into fast-breaks, portions solved against the targets.
   Ported verbatim — do not change what this produces without sign-off.
   ============================================================ */
import type { Recipe, Week, Day, Away, Present, FbRef } from "../types";
import { RECIPES } from "../data/recipes";
import { SNACKS } from "../data/snacks";
import { FASTBREAKS } from "../data/fastbreaks";
import { rec, side, addon, fbrk, add, zero } from "./macros";
import { solveDay, type Solution } from "./solve";
import { CAL_TARGET } from "./targets";
import { mealKey } from "./travel";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** How long it actually takes standing at the stove. */
export const activeMin = (r: Recipe): number => parseInt(r.active, 10) || 30;

/** Wall-clock time — a different constraint. An 8-hour slow cooker is a fine
    Tuesday; a 12-hour brisket is not. Checking only hands-on time is a bug. */
export function totalMin(r: Recipe): number {
  const t = r.time.replace("–", "-");
  const hr = t.match(/([\d.]+)(?:-([\d.]+))?\s*hr/);
  const mn = t.match(/([\d.]+)\s*min/);
  return (hr ? parseFloat(hr[2] || hr[1]) * 60 : 0) + (mn ? parseFloat(mn[1]) : 0);
}

export const WEEKNIGHT_WALL_CAP = 540; // 9 hours — slow cooker yes, all-day smoke no

/* which sides belong with which kitchen */
const SIDE_MAP: Record<string, string[]> = {
  Mexican: ["cauli-rice", "charred-cabbage", "mexican-slaw", "elote-cauli"],
  "Tex-Mex": ["charred-cabbage", "mexican-slaw", "green-salad"],
  Thai: ["cauli-rice", "sauteed-spinach", "roasted-broccoli"],
  Vietnamese: ["cauli-rice", "green-salad", "sauteed-spinach"],
  Korean: ["cauli-rice", "sauteed-spinach", "charred-cabbage"],
  Sichuan: ["cauli-rice", "charred-cabbage", "roasted-mushrooms"],
  Indian: ["cauli-rice", "sauteed-spinach", "roasted-broccoli"],
  Filipino: ["cauli-rice", "charred-cabbage", "sauteed-spinach"],
  Ethiopian: ["charred-cabbage", "sauteed-spinach", "green-salad"],
  Greek: ["green-salad", "broiled-asparagus", "roasted-broccoli"],
  "North African": ["green-salad", "sauteed-spinach"],
  Cajun: ["broiled-asparagus", "mexican-slaw", "green-salad"],
  Texan: ["charred-cabbage", "cauli-mash", "green-beans-bacon", "creamed-spinach"],
  American: ["green-salad", "roasted-mushrooms", "broiled-asparagus", "cauli-mash", "green-beans-bacon"],
};

const ADDON_MAP: Record<string, string[]> = {
  Mexican: ["cotija", "avocado", "crema", "pico", "pickled-onion", "jalapeno-lime"],
  "Tex-Mex": ["cotija", "avocado", "jalapeno-lime"],
  Thai: ["chili-crisp", "jalapeno-lime"],
  Vietnamese: ["jalapeno-lime", "chili-crisp"],
  Korean: ["chili-crisp"],
  Sichuan: ["chili-crisp"],
  Indian: ["jalapeno-lime"],
  Filipino: ["chili-crisp"],
  Ethiopian: ["jalapeno-lime"],
  Greek: ["feta", "pickled-onion"],
  "North African": ["feta", "avocado"],
  Cajun: ["aioli", "pickled-onion"],
  Texan: ["pickles", "pickled-onion", "chimichurri"],
  American: ["aioli", "chimichurri", "pickles", "avocado"],
};

/* what the family gets alongside */
const FAMILY_MAP: Record<string, string[]> = {
  Mexican: ["corn-tortillas"],
  "Tex-Mex": ["corn-tortillas", "beans"],
  Thai: ["rice"],
  Vietnamese: ["vermicelli"],
  Korean: ["rice"],
  Sichuan: ["rice"],
  Indian: ["naan"],
  Filipino: ["rice"],
  Ethiopian: ["injera"],
  Greek: ["pita"],
  "North African": ["pita"],
  Cajun: ["rice"],
  Texan: ["rolls"],
  American: ["potatoes"],
};

/** Default sides/add-ons/family for a dish, used when the user swaps a dinner in the UI. */
export function defaultPlate(id: string): { sides: string[]; addons: string[]; family: string[] } {
  const cuisine = rec(id)?.cuisine ?? "";
  return {
    sides: (SIDE_MAP[cuisine] || []).slice(0, 1),
    addons: (ADDON_MAP[cuisine] || []).slice(0, 1),
    family: FAMILY_MAP[cuisine] || [],
  };
}

/** Seeded PRNG so Regenerate gives a different-but-reproducible week each press. */
export function rngFrom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const shuffled = <T>(arr: T[], rnd: () => number): T[] => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

interface DayBuild extends Solution {
  sides: string[];
  addons: string[];
  fb: FbRef;
}

/** Try one dinner against one fast-break, shedding sides if the carb ceiling bites. */
export function buildDay(
  r: Recipe,
  fb: FbRef,
  rnd: () => number,
  calTarget: number = CAL_TARGET,
  present: Present = { fb: true, snack: true, dinner: true },
): DayBuild | null {
  const sidePool = SIDE_MAP[r.cuisine] || ["green-salad"];
  const addPool = ADDON_MAP[r.cuisine] || [];
  const s1 = shuffled(sidePool, rnd).slice(0, 1);
  const a1 = addPool.length ? shuffled(addPool, rnd).slice(0, 1) : [];
  const combos: { sides: string[]; addons: string[] }[] = [
    { sides: s1, addons: a1 },
    { sides: s1, addons: [] },
    { sides: [], addons: [] },
  ];
  const fbM = fb.k === "left" ? rec(fb.id)!.m : fbrk(fb.id)!.m;
  let fallback: DayBuild | null = null;
  for (const cb of combos) {
    let m = { ...r.m };
    cb.sides.forEach((x) => {
      const s = side(x);
      if (s) m = add(m, s.m);
    });
    cb.addons.forEach((x) => {
      const ad = addon(x);
      if (ad) m = add(m, ad.m);
    });
    const sol = solveDay(fbM, m, calTarget, present);
    if (!sol) continue;
    const day: DayBuild = { ...cb, ...sol, fb };
    if (sol.ok) return day;
    if (!fallback || sol.score < fallback.score) fallback = day;
  }
  return fallback;
}

export function generateWeek(
  seed: number,
  lastSeen: Record<string, number> = {},
  calTarget: number = CAL_TARGET,
  away: Away = {},
  famCooks: boolean = true,
): Week {
  const rnd = rngFrom(seed);
  const pool = shuffled(RECIPES, rnd);
  /* higher = longer since it was cooked; never-cooked sorts first */
  const stale = (r: Recipe) => (lastSeen[r.id] === undefined ? 99 : lastSeen[r.id]);
  const reheats = (r: Recipe) => !r.noLeftover;

  /* A night he's away and the family isn't cooking has no meal at all —
     don't pick a dish, don't burn one from the rotation. */
  const skipDinner = (i: number) => !!away[mealKey(i, "dinner")] && !famCooks;

  const chosen: (string | null)[] = [];
  DAYS.forEach((day, i) => {
    if (skipDinner(i)) {
      chosen.push(null);
      return;
    }
    const weekend = day === "Sun" || day === "Sat";
    const prevId = [...chosen].reverse().find(Boolean);
    const prevCuisine = prevId ? rec(prevId)!.cuisine : null;
    const used = new Set(chosen.filter(Boolean));
    const goneForDinner = !!away[mealKey(i, "dinner")];
    const ok = pool.filter((r) => {
      if (used.has(r.id)) return false;
      if (!weekend && (activeMin(r) > 45 || totalMin(r) > WEEKNIGHT_WALL_CAP)) return false;
      if (r.cuisine === prevCuisine) return false;
      /* Sunday seeds the week — but only if he's here to eat from it */
      if (i === 0 && !away[mealKey(0, "dinner")] && (!reheats(r) || r.servings < 6)) return false;
      /* a night he's away is the family's; keep it quick and don't burn a batch dish on it */
      if (goneForDinner && activeMin(r) > 30) return false;
      return true;
    });
    const relaxed = ok.length ? ok : pool.filter((r) => !used.has(r.id));
    /* shuffle already randomized the pool, and sort is stable, so this rotates
       the rotation without making the same week every time */
    relaxed.sort((a, b) => stale(b) - stale(a));
    chosen.push(relaxed[0].id);
  });

  /* Fast-break and dinner get chosen together: a leftover is preferred, but if the
     pairing can't clear 175g of protein we fall back to a standalone fast-break. */
  const claimCount: Record<string, number> = {};
  /* is this dinner actually going to be cooked? */
  const cooked = (j: number) => !(away[mealKey(j, "dinner")] && !famCooks);

  const week: Week = DAYS.map((day, i) => {
    const present: Present = {
      fb: !away[mealKey(i, "fb")],
      snack: !away[mealKey(i, "snack")],
      dinner: !away[mealKey(i, "dinner")],
    };
    if (skipDinner(i)) {
      const fbOpt: FbRef = present.fb
        ? { k: "fb", id: shuffled(FASTBREAKS, rnd)[0].id }
        : { k: "fb", id: FASTBREAKS[0].id };
      const sol: Solution =
        present.fb || present.snack
          ? solveDay(fbrk(fbOpt.id)!.m, zero(), calTarget, { ...present, dinner: false })!
          : { score: 0, ok: true, snack: SNACKS[0].id, pfb: 1, p: 1 };
      return {
        day,
        fb: fbOpt,
        pfb: sol.pfb,
        snack: sol.snack,
        dinner: { id: null, skip: true, p: 1, sides: [], addons: [], family: [] },
      };
    }
    const r = rec(chosen[i])!;
    const options: FbRef[] = [];
    for (let j = i - 1; j >= 0; j--) {
      if (!chosen[j]) continue; // nothing was cooked that night
      const cand = rec(chosen[j])!;
      if (!reheats(cand)) continue;
      if (!cooked(j)) continue; // never plan around food nobody made
      if (i - j > 3) continue; // four-day-old leftovers aren't a meal
      if ((claimCount[cand.id] || 0) >= 2) continue;
      options.push({ k: "left", id: cand.id });
    }
    shuffled(FASTBREAKS, rnd).forEach((f) => options.push({ k: "fb", id: f.id }));

    let picked: DayBuild | null = null,
      fallback: DayBuild | null = null;
    for (const fb of options) {
      const built = buildDay(r, fb, rnd, calTarget, present);
      if (!built) continue;
      if (built.ok) {
        picked = built;
        break;
      }
      if (!fallback || built.score < fallback.score) fallback = built;
    }
    const chosenDay: { sides: string[]; addons: string[]; snack: string; pfb: number; p: number; fb: FbRef } =
      picked || fallback || { sides: [], addons: [], snack: "shake", pfb: 1, p: 1, fb: options[0] };
    if (chosenDay.fb.k === "left" && present.fb)
      claimCount[chosenDay.fb.id] = (claimCount[chosenDay.fb.id] || 0) + 1;

    return {
      day,
      fb: chosenDay.fb,
      pfb: chosenDay.pfb,
      snack: chosenDay.snack,
      dinner: {
        id: r.id,
        p: chosenDay.p,
        sides: chosenDay.sides,
        addons: chosenDay.addons,
        family: FAMILY_MAP[r.cuisine] || [],
      },
    };
  });
  return week;
}

/* Re-pick a day's fast-break + portions against the current week, keeping its
   dinner. Used to repair a downstream day whose leftover chain was broken by a
   reroll. Mirrors generateWeek's per-day fast-break selection. */
function repairFastBreak(
  week: Week,
  j: number,
  rnd: () => number,
  calTarget: number,
  away: Away,
  famCooks: boolean,
): Day {
  const d = week[j];
  const r = rec(d.dinner.id);
  if (!r) return d;
  const present: Present = {
    fb: !away[mealKey(j, "fb")],
    snack: !away[mealKey(j, "snack")],
    dinner: !away[mealKey(j, "dinner")],
  };
  const cooked = (m: number) => !(away[mealKey(m, "dinner")] && !famCooks);
  // Count present-fast-break leftover claims across the WHOLE week (except day j),
  // so a repaired day can't push a dish past the two-claim limit set elsewhere.
  const claimCount: Record<string, number> = {};
  for (let x = 0; x < week.length; x++)
    if (x !== j && week[x].fb.k === "left" && !away[mealKey(x, "fb")])
      claimCount[week[x].fb.id] = (claimCount[week[x].fb.id] || 0) + 1;

  const options: FbRef[] = [];
  for (let m = j - 1; m >= 0; m--) {
    if (!week[m].dinner.id) continue;
    const cand = rec(week[m].dinner.id);
    if (!cand || cand.noLeftover) continue;
    if (!cooked(m)) continue;
    if (j - m > 3) continue;
    if ((claimCount[cand.id] || 0) >= 2) continue;
    options.push({ k: "left", id: cand.id });
  }
  shuffled(FASTBREAKS, rnd).forEach((f) => options.push({ k: "fb", id: f.id }));

  let picked: DayBuild | null = null,
    fallback: DayBuild | null = null;
  for (const fb of options) {
    const built = buildDay(r, fb, rnd, calTarget, present);
    if (!built) continue;
    if (built.ok) {
      picked = built;
      break;
    }
    if (!fallback || built.score < fallback.score) fallback = built;
  }
  const cd = picked || fallback;
  if (!cd) return d; // standalones are always in options, so this shouldn't happen
  return {
    ...d,
    fb: cd.fb,
    pfb: cd.pfb,
    snack: cd.snack,
    dinner: { ...d.dinner, p: cd.p, sides: cd.sides, addons: cd.addons },
  };
}

/**
 * Reroll one day for a different dish and return the updated WEEK.
 *
 * Diverges from the prototype (authorized): after swapping day i's dinner, any
 * later day whose leftover fast-break pointed at the now-removed dish is repaired
 * so the week never carries a dangling leftover chain. The prototype returned just
 * the day and relied on the UI's staleWarnings to surface the break.
 */
export function regenerateDay(
  week: Week,
  i: number,
  seed: number,
  calTarget: number = CAL_TARGET,
  away: Away = {},
  famCooks: boolean = true,
): Week {
  const rnd = rngFrom(seed);
  const day = week[i];
  if (away[mealKey(i, "dinner")] && !famCooks) return week; // nothing to reroll
  const oldId = day.dinner.id;
  const weekend = day.day === "Sun" || day.day === "Sat";
  const used = new Set(week.map((d, x) => (x === i ? null : d.dinner.id)).filter(Boolean));
  const neighbours = [week[i - 1], week[i + 1]]
    .filter((d) => d && d.dinner.id)
    .map((d) => rec(d.dinner.id)!.cuisine);

  const cands = shuffled(RECIPES, rnd).filter((r) => {
    if (used.has(r.id) || r.id === day.dinner.id) return false;
    if (!weekend && (activeMin(r) > 45 || totalMin(r) > WEEKNIGHT_WALL_CAP)) return false;
    if (neighbours.includes(r.cuisine)) return false;
    return true;
  });
  const pool = cands.length ? cands : shuffled(RECIPES, rnd).filter((r) => !used.has(r.id));

  const present: Present = {
    fb: !away[mealKey(i, "fb")],
    snack: !away[mealKey(i, "snack")],
    dinner: !away[mealKey(i, "dinner")],
  };
  const fbOptions: FbRef[] = [day.fb, ...shuffled(FASTBREAKS, rnd).map((f) => ({ k: "fb" as const, id: f.id }))];

  let newDay: Day | null = null;
  outer: for (const r of pool) {
    for (const fb of fbOptions) {
      if (fb.k === "left") {
        const src = week.findIndex((d, x) => x < i && !!d.dinner.id && d.dinner.id === fb.id);
        if (src < 0 || i - src > 3 || (away[mealKey(src, "dinner")] && !famCooks)) continue;
      }
      const built = buildDay(r, fb, rnd, calTarget, present);
      if (built && built.ok) {
        newDay = {
          ...day,
          fb: built.fb,
          pfb: built.pfb,
          snack: built.snack,
          dinner: {
            id: r.id,
            p: built.p,
            sides: built.sides,
            addons: built.addons,
            family: FAMILY_MAP[r.cuisine] || [],
          },
        };
        break outer;
      }
    }
  }
  if (!newDay) return week; // couldn't find a valid reroll — leave the week untouched

  const next: Week = week.map((d, x) => (x === i ? newDay! : d));
  // Repair downstream leftovers that referenced the dish we just rerolled away.
  if (oldId) {
    for (let j = i + 1; j < next.length; j++) {
      if (next[j].fb.k === "left" && next[j].fb.id === oldId) {
        next[j] = repairFastBreak(next, j, rngFrom(seed + 1 + j), calTarget, away, famCooks);
      }
    }
  }
  return next;
}
