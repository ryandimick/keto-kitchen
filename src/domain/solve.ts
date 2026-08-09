/* ============================================================
   Portion solving for one day against the targets.
   `present` says which meals he's home for; targets scale to that,
   and the carb ceiling scales too so there's headroom for meals out.
   Returns { ok:false } when targets can't be met — the generator then
   tries a different fast-break rather than shipping a short day.
   THIS IS LOAD-BEARING. See CLAUDE.md Part 1.
   ============================================================ */
import type { Macros, Present } from "../types";
import { SNACKS } from "../data/snacks";
import { zero } from "./macros";
import { CARB_CEILING, PROTEIN_TARGET, CAL_TARGET } from "./targets";

export interface Solution {
  score: number;
  ok: boolean;
  snack: string;
  pfb: number;
  p: number;
}

export function solveDay(
  fbM: Macros,
  plateM: Macros,
  calTarget: number = CAL_TARGET,
  present: Present = { fb: true, snack: true, dinner: true },
): Solution | null {
  const n = (present.fb ? 1 : 0) + (present.snack ? 1 : 0) + (present.dinner ? 1 : 0);
  if (n === 0) return { score: 0, ok: true, snack: SNACKS[0].id, pfb: 1, p: 1 };
  const k = n / 3;
  const pTgt = PROTEIN_TARGET * k,
    calTgt = calTarget * k,
    carbCap = CARB_CEILING * k;
  let best: Solution | null = null;
  const snackOpts: { id: string; m: Macros }[] = present.snack ? SNACKS : [{ id: SNACKS[0].id, m: zero() }];
  for (const s of snackOpts) {
    for (let pfb = 1; pfb <= 3; pfb += 0.25) {
      for (let p = 1; p <= 3; p += 0.25) {
        const fw = present.fb ? pfb : 0,
          dw = present.dinner ? p : 0;
        const cal = fbM.cal * fw + s.m.cal + plateM.cal * dw;
        const pr = fbM.p * fw + s.m.p + plateM.p * dw;
        const c = fbM.c * fw + s.m.c + plateM.c * dw;
        if (c > carbCap) continue;
        if (cal > calTgt * 1.12) continue;
        let score = Math.abs(cal - calTgt) / 40;
        score += pr < pTgt ? (pTgt - pr) * 1.5 : (pr - pTgt) * 0.08;
        const ok = pr >= pTgt;
        if (!best || (ok && !best.ok) || (ok === best.ok && score < best.score))
          best = { score, ok, snack: s.id, pfb: present.fb ? pfb : 1, p: present.dinner ? p : 1 };
        if (!present.dinner) break;
      }
      if (!present.fb) break;
    }
  }
  return best;
}
