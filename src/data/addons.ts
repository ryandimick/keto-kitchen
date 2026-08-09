import type { Addon } from "../types";

export const ADDONS: Addon[] = [
  { id: "cotija", n: "Cotija / queso fresco", s: "1 oz", m: { cal: 100, p: 6, c: 1, f: 8 }, ing: [{ q: 4, u: "oz", n: "cotija or queso fresco", a: "Dairy" }] },
  { id: "avocado", n: "Avocado", s: "½", m: { cal: 120, p: 1, c: 2, f: 11 }, ing: [{ q: 1, u: "", n: "avocado", a: "Produce" }] },
  { id: "crema", n: "Crema / sour cream", s: "2 tbsp", m: { cal: 60, p: 1, c: 1, f: 6 }, ing: [{ q: 0.5, u: "cup", n: "Mexican crema or sour cream", a: "Dairy" }] },
  { id: "salsa-verde", n: "Salsa verde", s: "2 tbsp", m: { cal: 15, p: 0, c: 2, f: 0 }, ing: [{ q: 1, u: "jar", n: "salsa verde", a: "Pantry" }] },
  { id: "pico", n: "Pico de gallo", s: "¼ cup", m: { cal: 15, p: 0, c: 2, f: 0 }, ing: [{ q: 2, u: "", n: "roma tomatoes", a: "Produce" }, { q: 0.5, u: "", n: "white onion", a: "Produce" }, { q: 1, u: "bunch", n: "cilantro", a: "Produce" }] },
  { id: "pickled-onion", n: "Pickled red onion", s: "2 tbsp", m: { cal: 12, p: 0, c: 2, f: 0 }, ing: [{ q: 1, u: "", n: "red onion", a: "Produce" }, { q: 0.5, u: "cup", n: "apple cider vinegar", a: "Pantry" }] },
  { id: "chimichurri", n: "Chimichurri", s: "2 tbsp", m: { cal: 90, p: 0, c: 1, f: 10 }, ing: [{ q: 1, u: "bunch", n: "flat-leaf parsley", a: "Produce" }, { q: 0.5, u: "cup", n: "olive oil", a: "Pantry" }, { q: 3, u: "tbsp", n: "red wine vinegar", a: "Pantry" }] },
  { id: "aioli", n: "Garlic aioli", s: "2 tbsp", m: { cal: 180, p: 0, c: 0, f: 20 }, ing: [{ q: 0.5, u: "cup", n: "mayonnaise", a: "Pantry" }, { q: 3, u: "cloves", n: "garlic", a: "Produce" }] },
  { id: "chili-crisp", n: "Chili crisp", s: "1 tbsp", m: { cal: 80, p: 1, c: 1, f: 8 }, ing: [{ q: 1, u: "jar", n: "chili crisp", a: "Pantry" }] },
  { id: "feta", n: "Feta or parmesan", s: "1 oz", m: { cal: 75, p: 4, c: 1, f: 6 }, ing: [{ q: 4, u: "oz", n: "feta", a: "Dairy" }] },
  { id: "jalapeno-lime", n: "Jalapeño, cilantro, lime", s: "to taste", m: { cal: 10, p: 0, c: 1, f: 0 }, ing: [{ q: 2, u: "", n: "jalapeños", a: "Produce" }, { q: 1, u: "bunch", n: "cilantro", a: "Produce" }, { q: 2, u: "", n: "limes", a: "Produce" }] },
  { id: "pickles", n: "Dill pickles", s: "3 spears", m: { cal: 5, p: 0, c: 1, f: 0 }, ing: [{ q: 1, u: "jar", n: "dill pickles", a: "Pantry" }] },
];
