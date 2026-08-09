import type { FastBreak } from "../types";

export const FASTBREAKS: FastBreak[] = [
  { id: "eggs-sausage", n: "4 eggs, sausage, half an avocado", m: { cal: 640, p: 45, c: 4, f: 50 }, how: "Fry the eggs in the sausage fat. Ten minutes.",
    ing: [{ q: 4, u: "", n: "eggs", a: "Dairy" }, { q: 4, u: "oz", n: "breakfast sausage", a: "Meat" }, { q: 1, u: "", n: "avocado", a: "Produce" }] },
  { id: "rotisserie-spinach", n: "Rotisserie chicken over spinach", m: { cal: 520, p: 55, c: 4, f: 30 }, how: "No cooking. Olive oil, parmesan, lemon, black pepper.",
    ing: [{ q: 1, u: "", n: "rotisserie chicken", a: "Meat" }, { q: 5, u: "oz", n: "baby spinach", a: "Produce" }, { q: 2, u: "oz", n: "parmesan", a: "Dairy" }] },
  { id: "double-tuna", n: "Two tuna pouches, mayo, pickles", m: { cal: 480, p: 50, c: 2, f: 30 }, how: "Desk-proof. Zero prep, no smell if you use pouches.",
    ing: [{ q: 2, u: "", n: "tuna pouches", a: "Pantry" }, { q: 3, u: "tbsp", n: "mayonnaise", a: "Pantry" }] },
  { id: "shake-eggs-cheese", n: "Shake, 3 eggs, cheese", m: { cal: 520, p: 48, c: 5, f: 32 }, how: "The emergency option. Nothing to cook but the eggs.",
    ing: [{ q: 1, u: "scoop", n: "whey protein", a: "Pantry" }, { q: 3, u: "", n: "eggs", a: "Dairy" }, { q: 2, u: "oz", n: "cheddar", a: "Dairy" }] },
];
