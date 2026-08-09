/* ============================================================
   Measurement primitives shared by the normalize layer.
   Ported verbatim from the prototype.
   ============================================================ */

const FR: [number, string][] = [
  [0.125, "⅛"],
  [0.25, "¼"],
  [0.333, "⅓"],
  [0.5, "½"],
  [0.667, "⅔"],
  [0.75, "¾"],
];

/** Display a number as a whole, a common fraction, or one decimal. */
export function fmt(n: number): string {
  if (!n) return "";
  const w = Math.floor(n),
    fr = n - w;
  if (fr < 0.05) return String(w);
  const hit = FR.find(([v]) => Math.abs(fr - v) < 0.05);
  if (hit) return w > 0 ? `${w}${hit[1]}` : hit[1];
  return (Math.round(n * 10) / 10).toString();
}

/** Plural unit forms collapse to singular so they can be summed. */
export const UNIT_ALIAS: Record<string, string> = {
  cups: "cup",
  stalks: "stalk",
  slices: "slice",
  cloves: "clove",
  sprigs: "sprig",
  cans: "can",
  jars: "jar",
  heads: "head",
  tins: "tin",
  scoops: "scoop",
  bunches: "bunch",
};

/** Volume units expressed in teaspoons. */
export const VOL: Record<string, number> = { tsp: 1, tbsp: 3, cup: 48 };
/** Weight units expressed in ounces. */
export const WT: Record<string, number> = { oz: 1, lb: 16 };

/** Round to the nearest step. */
export const round = (n: number, step: number): number => Math.round(n / step) * step;
