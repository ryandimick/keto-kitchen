/* ============================================================
   PANTRY STAPLES — static data.
   The derived audit list (STAPLE_CANDIDATES) and defaultPantry()
   live in domain/pantry.ts because they depend on normalize().
   ============================================================ */

/* Bulk liquids get a higher "unusual use" bar before they surface on the list. */
export const BULK = new Set<string>([
  "olive oil", "neutral oil", "avocado oil", "toasted sesame oil",
  "soy sauce", "fish sauce", "mayonnaise", "salt (kosher or coarse)", "black pepper",
  "apple cider vinegar", "red wine vinegar", "rice vinegar (unseasoned)", "white vinegar",
]);

/* Countables bought by the jar/can/tin flag at one unit rather than ten loose. */
export const JAR_UNITS = new Set<string>(["jar", "can", "tin", "bottle", "head", "scoop"]);

/* Shelf-stable seasonings and condiments assumed on hand by default.
   Everything else in Pantry/Spices is a weekly consumable. */
export const STAPLE_DEFAULTS: string[] = [
  // spice rack
  "salt (kosher or coarse)", "black pepper", "white pepper", "whole black peppercorns",
  "cumin", "whole cumin seed", "chili powder", "chipotle chili powder", "paprika", "smoked paprika",
  "cayenne", "garlic powder", "onion powder", "dried oregano", "dried thyme", "cinnamon",
  "cardamom", "ground allspice", "ground coriander", "turmeric", "garam masala", "berbere",
  "bay leaves", "red pepper flakes", "dried red chilies", "Sichuan peppercorns",
  // oils, vinegars, sauces
  "olive oil", "neutral oil", "avocado oil", "toasted sesame oil", "toasted sesame seeds",
  "soy sauce", "fish sauce", "apple cider vinegar", "red wine vinegar", "rice vinegar (unseasoned)",
  "white vinegar", "Shaoxing wine", "mayonnaise", "yellow mustard", "tomato paste",
  // jarred seasonings that live in the door forever
  "Thai green curry paste", "Thai red curry paste", "panang curry paste",
  "achiote (annatto) paste", "gochugaru (Korean chili flake)", "doenjang (fermented soybean paste)",
  "harissa", "chili crisp", "brined green peppercorns", "unsweetened peanut butter",
];
