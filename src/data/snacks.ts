import type { Snack } from "../types";

export const SNACKS: Snack[] = [
  { id: "shake-eggs", n: "Whey shake + 2 hard-boiled eggs", m: { cal: 270, p: 37, c: 4, f: 11 }, ing: [{ q: 1, u: "scoop", n: "whey protein", a: "Pantry" }, { q: 2, u: "", n: "eggs", a: "Dairy" }] },
  { id: "turkey-rollups", n: "Turkey and cheese roll-ups", m: { cal: 300, p: 34, c: 3, f: 17 }, ing: [{ q: 4, u: "oz", n: "sliced deli turkey", a: "Meat" }, { q: 2, u: "oz", n: "provolone or cheddar", a: "Dairy" }] },
  { id: "cottage-sticks", n: "Cottage cheese + a beef stick", m: { cal: 330, p: 35, c: 6, f: 18 }, ing: [{ q: 1, u: "cup", n: "full-fat cottage cheese", a: "Dairy" }, { q: 1, u: "", n: "beef stick (no sugar added)", a: "Meat" }] },
  { id: "string-cheese", n: "String cheese + beef sticks", m: { cal: 360, p: 31, c: 2, f: 26 }, ing: [{ q: 3, u: "", n: "string cheese", a: "Dairy" }, { q: 2, u: "", n: "beef sticks (no sugar added)", a: "Meat" }] },
  { id: "tuna-mayo", n: "Tuna pouch with mayo and pickles", m: { cal: 300, p: 25, c: 1, f: 22 }, ing: [{ q: 1, u: "", n: "tuna pouch", a: "Pantry" }, { q: 2, u: "tbsp", n: "mayonnaise", a: "Pantry" }] },
  { id: "yogurt-almonds", n: "Greek yogurt + almonds", m: { cal: 380, p: 28, c: 9, f: 24 }, ing: [{ q: 1, u: "cup", n: "full-fat Greek yogurt", a: "Dairy" }, { q: 1, u: "oz", n: "almonds", a: "Pantry" }] },
  { id: "eggs-olives", n: "3 hard-boiled eggs + olives", m: { cal: 280, p: 19, c: 2, f: 22 }, ing: [{ q: 3, u: "", n: "eggs", a: "Dairy" }, { q: 0.5, u: "cup", n: "olives", a: "Pantry" }] },
  { id: "sardines", n: "Sardines and pickles", m: { cal: 260, p: 23, c: 1, f: 18 }, ing: [{ q: 1, u: "tin", n: "sardines in olive oil", a: "Pantry" }] },
  { id: "shake", n: "Whey shake alone", m: { cal: 130, p: 25, c: 3, f: 2 }, ing: [{ q: 1, u: "scoop", n: "whey protein", a: "Pantry" }] },
];
