import React, { useState, useEffect, useMemo } from "react";


/* ============================================================
   TARGETS
   ============================================================ */
const CARB_CEILING = 25;
const PROTEIN_TARGET = 175;
const CAL_TARGET = 2250;
const AISLES = ["Meat", "Seafood", "Produce", "Dairy", "Pantry", "Spices", "Family"];

/* Carb vehicles and sides the family eats alongside your plate.
   These hit the shopping list and NEVER hit your macros. */
const FAMILY = [
  { id: "corn-tortillas", n: "Corn tortillas", ing: [{ q: 2.5, u: "", n: "corn tortillas", a: "Family" }] },
  { id: "flour-tortillas", n: "Flour tortillas", ing: [{ q: 2, u: "", n: "flour tortillas", a: "Family" }] },
  { id: "rice", n: "Rice", ing: [{ q: 0.33, u: "cup", n: "jasmine or basmati rice (dry)", a: "Family" }] },
  { id: "pasta", n: "Pasta", ing: [{ q: 3, u: "oz", n: "dried pasta", a: "Family" }] },
  { id: "buns", n: "Burger buns", ing: [{ q: 1, u: "", n: "burger buns", a: "Family" }] },
  { id: "potatoes", n: "Potatoes", ing: [{ q: 6, u: "oz", n: "baby potatoes", a: "Family" }] },
  { id: "rolls", n: "Dinner rolls / bread", ing: [{ q: 1.5, u: "", n: "dinner rolls", a: "Family" }] },
  { id: "vermicelli", n: "Rice vermicelli", ing: [{ q: 3, u: "oz", n: "rice vermicelli", a: "Family" }] },
  { id: "pita", n: "Pita", ing: [{ q: 1, u: "", n: "pita bread", a: "Family" }] },
  { id: "naan", n: "Naan", ing: [{ q: 1, u: "", n: "naan", a: "Family" }] },
  { id: "injera", n: "Injera", ing: [{ q: 1, u: "", n: "injera", a: "Family" }] },
  { id: "chips", n: "Tortilla chips", ing: [{ q: 2, u: "oz", n: "tortilla chips", a: "Family" }] },
  { id: "cornbread", n: "Cornbread", ing: [{ q: 1, u: "", n: "cornbread mix", a: "Family" }] },
  { id: "beans", n: "Refried or pinto beans", ing: [{ q: 0.5, u: "cup", n: "pinto or refried beans", a: "Family" }] },
];

/* ============================================================
   DINNERS — the 14
   ============================================================ */
const RECIPES = [
  {
    id: "carnitas", name: "Puerko Verde Carnitas", sub: "Slow-cooker pork shoulder, broiled for crisp edges",
    cuisine: "Mexican", time: "8 hr", active: "20 min hands-on", servings: 8, mine: true,
    m: { cal: 400, p: 38, c: 3, f: 26 },
    ing: [
      { q: 4.5, u: "lb", n: "boneless pork shoulder", a: "Meat" },
      { q: 5, u: "cloves", n: "garlic", a: "Produce" },
      { q: 2, u: "", n: "limes", a: "Produce" },
      { q: 1, u: "", n: "orange", a: "Produce" },
      { q: 1, u: "can", n: "light lager (12 oz)", a: "Pantry" },
      { q: 0.5, u: "cup", n: "salsa verde", a: "Pantry" },
      { q: 1, u: "tbsp", n: "salt", a: "Spices" },
      { q: 1, u: "tsp", n: "cumin", a: "Spices" },
      { q: 1, u: "tsp", n: "chili powder", a: "Spices" },
      { q: 1, u: "tsp", n: "black pepper", a: "Spices" },
      { q: 1, u: "tsp", n: "dried oregano", a: "Spices" },
      { q: 0.25, u: "tsp", n: "cinnamon", a: "Spices" },
      { q: 0.5, u: "tsp", n: "cayenne", a: "Spices" },
    ],
    steps: [
      "Place the pork shoulder in the slow cooker. Press the garlic over it and rub in the salt, cumin, chili powder, black pepper, oregano, cinnamon, and cayenne.",
      "Add lime juice, orange juice, lager, and salsa verde. Cover and cook on low for 8 hours.",
      "Shred with two forks directly in the cooker. It should fall apart with no resistance.",
      "Heat the broiler. Spread the pork on a foil-lined sheet, spoon over a few tablespoons of the cooking liquid, and broil 5–10 minutes until the edges brown. Turn once.",
    ],
    notes: "Don't reduce the leftover liquid into a glaze — that concentrates the orange and beer sugars. A few spoonfuls before broiling is right. Swapping the lager for a light beer drops the batch from ~13g carbs to ~3g.",
    leftover: "Reheats better than anything else here. Crisp it hard in a skillet — it improves on day two.",
  },
  {
    id: "charro", name: "Charro Beans, Rebuilt", sub: "Black soybeans and shredded chuck — a main, not a side",
    cuisine: "Tex-Mex", time: "1 hr 15 min", active: "25 min hands-on", servings: 6, mine: true,
    m: { cal: 740, p: 55, c: 6, f: 52 },
    ing: [
      { q: 0.5, u: "lb", n: "bacon", a: "Meat" },
      { q: 1.5, u: "lb", n: "cooked chuck roast or pulled pork, shredded", a: "Meat" },
      { q: 0.5, u: "", n: "yellow onion", a: "Produce" },
      { q: 2, u: "cloves", n: "garlic", a: "Produce" },
      { q: 1, u: "", n: "jalapeño", a: "Produce" },
      { q: 1, u: "bunch", n: "cilantro", a: "Produce" },
      { q: 4, u: "cans", n: "black soybeans (15 oz), drained", a: "Pantry" },
      { q: 15, u: "oz", n: "diced tomatoes", a: "Pantry" },
      { q: 2.5, u: "cups", n: "beef broth", a: "Pantry" },
      { q: 2, u: "tsp", n: "salt", a: "Spices" },
      { q: 1, u: "tsp", n: "cumin", a: "Spices" },
      { q: 0.75, u: "tsp", n: "chipotle chili powder", a: "Spices" },
      { q: 0.5, u: "tsp", n: "dried oregano", a: "Spices" },
      { q: 0.5, u: "tsp", n: "smoked paprika", a: "Spices" },
      { q: 0.5, u: "tsp", n: "black pepper", a: "Spices" },
    ],
    steps: [
      "Render the bacon in a large pot over medium heat until crisp. Leave the fat.",
      "Cook the onion, garlic, and jalapeño in the bacon fat until translucent, about 6 minutes.",
      "Add the diced tomatoes, broth, shredded meat, and all the spices. Simmer uncovered 30 minutes.",
      "Add the drained soybeans. Simmer another 30 minutes until it tightens up.",
      "Stir in the cilantro off the heat.",
    ],
    notes: "Half a pound of bacon instead of a full pound keeps all the smoke and drops 1,200 empty calories. The chuck is what turns this from a side into a main. Slow cooker: low 3 hours, soybeans in for the final 45 minutes.",
    leftover: "Thickens overnight. Loosen with a splash of broth when you reheat.",
  },
  {
    id: "greencurry", name: "Thai Green Curry", sub: "Chicken thighs, cracked coconut cream, Thai basil",
    cuisine: "Thai", time: "35 min", active: "35 min hands-on", servings: 4,
    m: { cal: 620, p: 48, c: 7, f: 44 },
    ing: [
      { q: 2, u: "lb", n: "boneless skinless chicken thighs", a: "Meat" },
      { q: 2, u: "cans", n: "full-fat coconut milk (13.5 oz)", a: "Pantry" },
      { q: 3, u: "tbsp", n: "Thai green curry paste", a: "Pantry" },
      { q: 2, u: "tbsp", n: "fish sauce", a: "Pantry" },
      { q: 3, u: "cloves", n: "garlic", a: "Produce" },
      { q: 1, u: "tbsp", n: "fresh ginger", a: "Produce" },
      { q: 1, u: "cup", n: "green beans", a: "Produce" },
      { q: 1, u: "", n: "red bell pepper", a: "Produce" },
      { q: 2, u: "cups", n: "baby spinach", a: "Produce" },
      { q: 1, u: "cup", n: "Thai basil", a: "Produce" },
      { q: 1, u: "", n: "lime", a: "Produce" },
      { q: 0.5, u: "tsp", n: "salt", a: "Spices" },
    ],
    steps: [
      "Open the coconut milk without shaking. Scoop the thick cream off one can into a skillet over medium heat. Simmer 5 minutes until it thickens and oil beads at the edges.",
      "Add curry paste, garlic, and ginger. Fry 3 minutes until the oil separates and turns green. This step is the whole dish.",
      "Add the chicken, coat every piece, cook 5 minutes.",
      "Pour in the remaining coconut milk, add fish sauce and salt. Gentle simmer 12 minutes — never a hard boil, which splits coconut milk.",
      "Add green beans and bell pepper. Simmer 5 minutes until crisp-tender.",
      "Off heat, stir in spinach, basil, and lime juice.",
    ],
    notes: "Curry paste is the biggest variable. Maesri and Aroy-D have no added sugar. Thai Kitchen is thin — you'll need nearly double. Skip palm sugar entirely.",
    leftover: "Sauce holds well, vegetables soften. Hold the spinach and basil and stir them in fresh as you reheat.",
  },
  {
    id: "redcurry", name: "Red Curry with Beef", sub: "Gaeng phet — same method, deeper chili",
    cuisine: "Thai", time: "35 min", active: "35 min hands-on", servings: 4,
    m: { cal: 640, p: 50, c: 6, f: 45 },
    ing: [
      { q: 2, u: "lb", n: "beef sirloin or chuck, sliced thin", a: "Meat" },
      { q: 2, u: "cans", n: "full-fat coconut milk (13.5 oz)", a: "Pantry" },
      { q: 3, u: "tbsp", n: "Thai red curry paste", a: "Pantry" },
      { q: 2, u: "tbsp", n: "fish sauce", a: "Pantry" },
      { q: 3, u: "cloves", n: "garlic", a: "Produce" },
      { q: 1, u: "tbsp", n: "fresh ginger", a: "Produce" },
      { q: 1, u: "", n: "red bell pepper", a: "Produce" },
      { q: 1, u: "cup", n: "green beans", a: "Produce" },
      { q: 4, u: "", n: "kaffir lime leaves", a: "Produce" },
      { q: 1, u: "cup", n: "Thai basil", a: "Produce" },
      { q: 1, u: "", n: "lime", a: "Produce" },
      { q: 0.5, u: "tsp", n: "salt", a: "Spices" },
    ],
    steps: [
      "Scoop the thick cream off one unshaken can into a skillet over medium heat. Simmer 5 minutes until oil beads at the edges.",
      "Add the red curry paste, garlic, and ginger. Fry 3 minutes until the oil separates and runs red.",
      "Add the beef and sear hard, 4 minutes. Don't crowd it — two batches if the pan is small.",
      "Add the remaining coconut milk, fish sauce, salt, and torn kaffir lime leaves. Gentle simmer 15 minutes.",
      "Add bell pepper and green beans, 5 minutes more.",
      "Off heat, stir in Thai basil and lime juice.",
    ],
    notes: "Red paste has the same carb profile as green — the difference is dried red chilies instead of fresh green. Skip the palm sugar. Beef holds up better here than chicken because the paste is more aggressive.",
    leftover: "Excellent on day two. The beef keeps tenderizing in the sauce.",
  },
  {
    id: "panang", name: "Panang Curry", sub: "Thick, peanut-rich, kaffir lime forward",
    cuisine: "Thai", time: "35 min", active: "35 min hands-on", servings: 4,
    m: { cal: 700, p: 50, c: 9, f: 52 },
    ing: [
      { q: 2, u: "lb", n: "boneless skinless chicken thighs", a: "Meat" },
      { q: 2, u: "cans", n: "full-fat coconut milk (13.5 oz)", a: "Pantry" },
      { q: 3, u: "tbsp", n: "panang curry paste", a: "Pantry" },
      { q: 2, u: "tbsp", n: "unsweetened peanut butter", a: "Pantry" },
      { q: 2, u: "tbsp", n: "fish sauce", a: "Pantry" },
      { q: 6, u: "", n: "kaffir lime leaves", a: "Produce" },
      { q: 1, u: "", n: "red bell pepper", a: "Produce" },
      { q: 1, u: "cup", n: "Thai basil", a: "Produce" },
      { q: 1, u: "", n: "lime", a: "Produce" },
      { q: 0.5, u: "tsp", n: "salt", a: "Spices" },
    ],
    steps: [
      "Crack the coconut cream and fry the panang paste in it for 3 minutes, same as any other curry.",
      "Stir in the peanut butter until it melts into the paste.",
      "Add the chicken, coat it, cook 5 minutes.",
      "Add only ONE remaining can of coconut milk — panang should be thick enough to cling, not soupy. Add fish sauce and four torn kaffir lime leaves. Simmer 15 minutes.",
      "Add the bell pepper for the last 4 minutes.",
      "Off heat: Thai basil, lime juice, and the last two kaffir lime leaves sliced into hair-thin ribbons over the top.",
    ],
    notes: "Check the peanut butter — most commercial brands add sugar. The ingredient list should read peanuts and salt. Kaffir lime leaf is not optional in panang; it's the defining flavor, and dried won't do it.",
    leftover: "Thickens to almost a paste overnight. Loosen with a splash of coconut milk.",
  },
  {
    id: "junglecurry", name: "Jungle Curry", sub: "Gaeng pa — no coconut milk, brutally hot",
    cuisine: "Thai", time: "30 min", active: "30 min hands-on", servings: 4,
    m: { cal: 365, p: 48, c: 6, f: 12 },
    ing: [
      { q: 2, u: "lb", n: "chicken breast, sliced", a: "Meat" },
      { q: 4, u: "cups", n: "chicken broth", a: "Pantry" },
      { q: 3, u: "tbsp", n: "Thai red curry paste", a: "Pantry" },
      { q: 2, u: "tbsp", n: "fish sauce", a: "Pantry" },
      { q: 2, u: "tbsp", n: "brined green peppercorns", a: "Pantry" },
      { q: 2, u: "tbsp", n: "neutral oil", a: "Pantry" },
      { q: 1, u: "cup", n: "green beans", a: "Produce" },
      { q: 1, u: "", n: "zucchini", a: "Produce" },
      { q: 8, u: "oz", n: "mushrooms", a: "Produce" },
      { q: 1, u: "stalk", n: "lemongrass", a: "Produce" },
      { q: 6, u: "", n: "kaffir lime leaves", a: "Produce" },
      { q: 4, u: "", n: "Thai chilies", a: "Produce" },
      { q: 1, u: "cup", n: "Thai or holy basil", a: "Produce" },
    ],
    steps: [
      "Fry the curry paste in the oil for 2 minutes — no coconut cream here, so watch it closely and keep it moving.",
      "Add the broth, bruised lemongrass, torn kaffir lime leaves, and green peppercorns. Bring to a boil.",
      "Add the chicken and simmer 6 minutes. Breast cooks fast; pull it the moment it's opaque.",
      "Add mushrooms, green beans, and zucchini. Simmer 5 minutes — they should stay crisp.",
      "Fish sauce and sliced chilies to finish, basil off the heat.",
    ],
    notes: "The leanest thing in your rotation by a wide margin — 13g of protein per 100 calories, nearly double the coconut curries. This is your lever for a day running heavy on calories and light on protein. Green peppercorns come brined in jars or cans at any Asian market; they're what makes it taste like jungle curry rather than soup. Thighs work if you want it richer, at about 430 calories.",
    leftover: "Holds well, and the heat mellows slightly. Add fresh basil when reheating.",
  },
  {
    id: "khuakling", name: "Khua Kling", sub: "Southern Thai dry curry — no liquid at all",
    cuisine: "Thai", time: "20 min", active: "20 min hands-on", servings: 4,
    m: { cal: 430, p: 44, c: 4, f: 26 },
    ing: [
      { q: 2, u: "lb", n: "lean ground pork or beef", a: "Meat" },
      { q: 3, u: "tbsp", n: "Thai red curry paste", a: "Pantry" },
      { q: 2, u: "tbsp", n: "fish sauce", a: "Pantry" },
      { q: 2, u: "tbsp", n: "neutral oil", a: "Pantry" },
      { q: 8, u: "", n: "kaffir lime leaves", a: "Produce" },
      { q: 1, u: "stalk", n: "lemongrass", a: "Produce" },
      { q: 4, u: "", n: "Thai chilies", a: "Produce" },
      { q: 1, u: "tsp", n: "turmeric", a: "Spices" },
      { q: 1, u: "tsp", n: "white pepper", a: "Spices" },
    ],
    steps: [
      "Fry the curry paste with the turmeric in oil over medium-high heat, 2 minutes, until it darkens and smells sharp.",
      "Add the ground meat and break it up completely. Cook 8–10 minutes.",
      "Keep going past the point where it looks done. The meat should fry in its own fat until the edges catch and crisp — this is the entire point of the dish.",
      "Add fish sauce, minced lemongrass, sliced chilies, and white pepper. Toss 2 minutes.",
      "Off heat, fold in the kaffir lime leaves sliced into the thinnest ribbons you can manage.",
    ],
    notes: "No liquid, no coconut milk, no sugar — the loudest thing you can cook in twenty minutes. Traditionally punishingly hot; four chilies is restrained. Slicing the kaffir lime leaves fine matters more than it sounds; whole leaves are unpleasant to chew.",
    leftover: "Reheats perfectly in a dry skillet. Crisps up even better the second time.",
  },
  {
    id: "tibs", name: "Beef Tibs", sub: "Berbere, spiced butter, jalapeño — fifteen minutes",
    cuisine: "Ethiopian", time: "20 min", active: "20 min hands-on", servings: 4,
    m: { cal: 540, p: 46, c: 5, f: 38 },
    ing: [
      { q: 2, u: "lb", n: "beef sirloin or ribeye, cubed", a: "Meat" },
      { q: 4, u: "tbsp", n: "butter", a: "Dairy" },
      { q: 1, u: "", n: "red onion", a: "Produce" },
      { q: 2, u: "", n: "jalapeños", a: "Produce" },
      { q: 3, u: "cloves", n: "garlic", a: "Produce" },
      { q: 1, u: "tbsp", n: "fresh ginger", a: "Produce" },
      { q: 2, u: "sprigs", n: "fresh rosemary", a: "Produce" },
      { q: 1, u: "", n: "tomato", a: "Produce" },
      { q: 3, u: "tbsp", n: "berbere", a: "Spices" },
      { q: 0.5, u: "tsp", n: "cardamom", a: "Spices" },
      { q: 1, u: "tsp", n: "salt", a: "Spices" },
    ],
    steps: [
      "Melt the butter with the rosemary, garlic, ginger, and cardamom over medium heat for 2 minutes. This is a shortcut niter kibbeh — the spiced butter that makes the dish.",
      "Raise the heat. Add the beef in a single layer and sear hard, 3 minutes, without stirring.",
      "Add the berbere and salt. Toss constantly for 90 seconds — berbere scorches fast and turns bitter.",
      "Add onion, jalapeño, and tomato. Cook 4 minutes; the onion should stay sharp and half-raw.",
      "Serve straight from the skillet. Family gets injera.",
    ],
    notes: "Berbere is the whole dish — a blend of chili, fenugreek, korarima, ajwain, and a dozen other things, with no sugar in it. Buy it from an Ethiopian grocer or Burlap & Barrel rather than a supermarket jar. The cleanest cuisine you'll cook: nothing to modify, nothing to substitute.",
    leftover: "Very good reheated. The berbere deepens overnight.",
  },
  {
    id: "shakingbeef", name: "Bò Lúc Lắc", sub: "Shaking beef — garlic, butter, lime-pepper dip",
    cuisine: "Vietnamese", time: "15 min", active: "15 min hands-on", servings: 4,
    m: { cal: 520, p: 47, c: 4, f: 34 },
    ing: [
      { q: 2, u: "lb", n: "beef sirloin, cut in 1-inch cubes", a: "Meat" },
      { q: 4, u: "tbsp", n: "butter", a: "Dairy" },
      { q: 6, u: "cloves", n: "garlic", a: "Produce" },
      { q: 1, u: "", n: "red onion", a: "Produce" },
      { q: 5, u: "oz", n: "watercress or mixed greens", a: "Produce" },
      { q: 2, u: "", n: "limes", a: "Produce" },
      { q: 2, u: "tbsp", n: "soy sauce", a: "Pantry" },
      { q: 1, u: "tbsp", n: "fish sauce", a: "Pantry" },
      { q: 1, u: "tbsp", n: "rice vinegar (unseasoned)", a: "Pantry" },
      { q: 1, u: "tbsp", n: "neutral oil", a: "Pantry" },
      { q: 2, u: "tsp", n: "coarse black pepper", a: "Spices" },
      { q: 1, u: "tsp", n: "salt", a: "Spices" },
    ],
    steps: [
      "Toss the beef with soy sauce, fish sauce, and half the minced garlic. Ten minutes is enough.",
      "Mix the dip: juice of one lime, 1 tsp salt, 1 tsp coarse black pepper. That's it — it's the point of the dish.",
      "Get a skillet ripping hot with the oil. Add the beef in one layer and leave it 90 seconds.",
      "Now shake the pan hard — that's the name — and keep the cubes moving 2 minutes more. Two batches if your pan is small.",
      "Butter and remaining garlic in for the last 30 seconds. Pile over watercress and raw onion, squeeze lime, serve the dip alongside.",
    ],
    notes: "Nearly every recipe puts sugar in the marinade — skip it entirely; the butter and the lime-pepper dip carry it. Fifteen minutes start to finish, which makes it the fastest thing in your rotation after the ribeye.",
    leftover: "Cook only what you'll eat. Reheated sirloin cubes go grey and tough.", noLeftover: true,
  },
  {
    id: "lemongrasspork", name: "Lemongrass Grilled Pork", sub: "Thịt nướng — herbs, lettuce, no noodles",
    cuisine: "Vietnamese", time: "30 min", active: "20 min hands-on", servings: 4,
    m: { cal: 500, p: 42, c: 5, f: 34 },
    ing: [
      { q: 2, u: "lb", n: "pork shoulder, sliced thin", a: "Meat" },
      { q: 3, u: "stalks", n: "lemongrass", a: "Produce" },
      { q: 4, u: "cloves", n: "garlic", a: "Produce" },
      { q: 2, u: "", n: "shallots", a: "Produce" },
      { q: 1, u: "head", n: "butter or red leaf lettuce", a: "Produce" },
      { q: 1, u: "", n: "English cucumber", a: "Produce" },
      { q: 1, u: "bunch", n: "mint", a: "Produce" },
      { q: 1, u: "bunch", n: "cilantro", a: "Produce" },
      { q: 2, u: "", n: "limes", a: "Produce" },
      { q: 3, u: "tbsp", n: "fish sauce", a: "Pantry" },
      { q: 1, u: "tbsp", n: "soy sauce", a: "Pantry" },
      { q: 2, u: "tbsp", n: "neutral oil", a: "Pantry" },
      { q: 1, u: "tsp", n: "black pepper", a: "Spices" },
    ],
    steps: [
      "Mince the lemongrass as fine as you can — only the pale bottom third; the green tops are woody. Blend or pound it with garlic, shallots, fish sauce, soy, oil, and pepper.",
      "Marinate the sliced pork at least 20 minutes; overnight is better.",
      "Grill or broil in a single layer, 3–4 minutes per side, until the edges char. Crowding steams it and you lose the whole point.",
      "Pile the herbs, cucumber, and lettuce on a platter.",
      "Wrap pork in lettuce with mint and cilantro, squeeze lime. Family gets vermicelli.",
    ],
    notes: "Traditional marinades run heavy on sugar for the char. Skip it — the shallot and lemongrass caramelize fine on their own under a hot broiler. Nước chấm is also sugar-built; use fish sauce cut with lime and a little water instead.",
    leftover: "Excellent cold, chopped over greens with the herbs.",
  },
  {
    id: "jeyuk", name: "Jeyuk Bokkeum", sub: "Spicy Korean pork, built on gochugaru not gochujang",
    cuisine: "Korean", time: "25 min", active: "25 min hands-on", servings: 4,
    m: { cal: 540, p: 44, c: 6, f: 36 },
    ing: [
      { q: 2, u: "lb", n: "pork shoulder, sliced thin", a: "Meat" },
      { q: 1, u: "", n: "yellow onion", a: "Produce" },
      { q: 6, u: "cloves", n: "garlic", a: "Produce" },
      { q: 1, u: "tbsp", n: "fresh ginger", a: "Produce" },
      { q: 4, u: "", n: "scallions", a: "Produce" },
      { q: 1, u: "head", n: "red leaf lettuce", a: "Produce" },
      { q: 3, u: "tbsp", n: "gochugaru (Korean chili flake)", a: "Pantry" },
      { q: 2, u: "tbsp", n: "doenjang (fermented soybean paste)", a: "Pantry" },
      { q: 2, u: "tbsp", n: "soy sauce", a: "Pantry" },
      { q: 1, u: "tbsp", n: "toasted sesame oil", a: "Pantry" },
      { q: 1, u: "tbsp", n: "neutral oil", a: "Pantry" },
      { q: 1, u: "tbsp", n: "toasted sesame seeds", a: "Pantry" },
    ],
    steps: [
      "Mix gochugaru, doenjang, soy sauce, sesame oil, minced garlic, and ginger into a paste. Toss the pork in it and leave 15 minutes.",
      "Get a wide skillet very hot with the neutral oil. Add the pork in two batches — crowding steams it and the sauce will scorch before the meat browns.",
      "Return everything to the pan with the sliced onion. Cook 4 minutes until the onion softens but keeps bite.",
      "Scallions and sesame seeds off the heat.",
      "Serve in lettuce cups. Family gets rice.",
    ],
    notes: "The standard version is built on gochujang, which is sugar-first — usually 10g or more per serving. Gochugaru plus doenjang gives you the heat and the fermented depth with almost none of it. Gochugaru is worth buying in a large bag; it's coarse, fruity, and not interchangeable with cayenne.",
    leftover: "Reheats well in a dry skillet. Good cold in lettuce too.",
  },
  {
    id: "samgyeopsal", name: "Samgyeopsal Ssam", sub: "Grilled pork belly, lettuce wraps, raw garlic",
    cuisine: "Korean", time: "25 min", active: "25 min hands-on", servings: 4,
    m: { cal: 660, p: 30, c: 5, f: 60 },
    ing: [
      { q: 1.5, u: "lb", n: "thick-cut pork belly", a: "Meat" },
      { q: 1, u: "head", n: "red leaf or butter lettuce", a: "Produce" },
      { q: 8, u: "", n: "perilla leaves (optional)", a: "Produce" },
      { q: 1, u: "head", n: "garlic", a: "Produce" },
      { q: 4, u: "", n: "scallions", a: "Produce" },
      { q: 1, u: "cup", n: "kimchi", a: "Produce" },
      { q: 2, u: "tbsp", n: "doenjang (fermented soybean paste)", a: "Pantry" },
      { q: 1, u: "tbsp", n: "gochugaru (Korean chili flake)", a: "Pantry" },
      { q: 1, u: "tbsp", n: "toasted sesame oil", a: "Pantry" },
      { q: 1, u: "tsp", n: "coarse salt", a: "Spices" },
      { q: 1, u: "tsp", n: "black pepper", a: "Spices" },
    ],
    steps: [
      "Mix the ssamjang: doenjang, gochugaru, sesame oil, two minced garlic cloves. Set aside.",
      "Slice the remaining garlic thin. Shred the scallions and toss with a little sesame oil and gochugaru.",
      "Grill the pork belly slices over high heat — no marinade, no oil — until deeply browned and the fat has rendered. 4–5 minutes a side.",
      "Cut into bite pieces with scissors, straight on the grill or pan.",
      "Build wraps: lettuce, perilla, pork, a dab of ssamjang, raw garlic, scallion, kimchi. Eat in one bite.",
    ],
    notes: "Worth flagging: at 4.5g protein per 100 calories this is the least protein-dense dish in your database — pork belly is mostly fat. Treat it as a weekend meal and pair it with a 35g protein snack, or grill some pork loin alongside. Check the kimchi label; a few brands add sugar, most don't. Gochujang would ruin the macros here — ssamjang built from doenjang does not.",
    leftover: "Cook what you'll eat. Reheated belly goes greasy.", noLeftover: true,
  },
  {
    id: "carneasada", name: "Carne Asada", sub: "Skirt steak, lime, orange zest, a very hot grill",
    cuisine: "Mexican", time: "15 min", active: "15 min hands-on", servings: 4, noLeftover: true,
    m: { cal: 560, p: 52, c: 3, f: 38 },
    ing: [
      { q: 2, u: "lb", n: "skirt or flank steak", a: "Meat" },
      { q: 6, u: "cloves", n: "garlic", a: "Produce" },
      { q: 3, u: "", n: "limes", a: "Produce" },
      { q: 1, u: "", n: "orange (zest only)", a: "Produce" },
      { q: 2, u: "", n: "jalapeños", a: "Produce" },
      { q: 1, u: "bunch", n: "cilantro", a: "Produce" },
      { q: 3, u: "tbsp", n: "olive oil", a: "Pantry" },
      { q: 2, u: "tsp", n: "cumin", a: "Spices" },
      { q: 2, u: "tsp", n: "chili powder", a: "Spices" },
      { q: 2, u: "tsp", n: "salt", a: "Spices" },
      { q: 1, u: "tsp", n: "black pepper", a: "Spices" },
    ],
    steps: [
      "Blend the garlic, juice of 2 limes, orange zest, jalapeños, half the cilantro, olive oil, cumin, chili powder, salt, and pepper.",
      "Marinate the steak 30 minutes. Not longer — the lime will start cooking the surface and turn it mealy.",
      "Get the grill or a cast iron skillet as hot as it goes. Pat the steak dry first.",
      "Sear 3 minutes per side for skirt, 4–5 for flank. It should be charred outside and rare-to-medium-rare inside.",
      "Rest 8 minutes, then slice thin AGAINST the grain. Skirt steak sliced with the grain is inedible. Squeeze the last lime over, scatter cilantro.",
    ],
    notes: "Nearly every recipe puts orange juice or brown sugar in the marinade for char. Zest gives you the aroma without the sugar, and a hot enough grill handles the rest. Family gets tortillas.",
    leftover: "Best eaten hot. If you cook extra, slice it cold over greens rather than reheating.",
  },
  {
    id: "polloasado", name: "Pollo Asado", sub: "Achiote and citrus thighs, broiled hard",
    cuisine: "Mexican", time: "40 min", active: "15 min hands-on", servings: 4,
    m: { cal: 560, p: 46, c: 4, f: 39 },
    ing: [
      { q: 3, u: "lb", n: "bone-in skin-on chicken thighs", a: "Meat" },
      { q: 2, u: "tbsp", n: "achiote (annatto) paste", a: "Pantry" },
      { q: 3, u: "tbsp", n: "olive oil", a: "Pantry" },
      { q: 3, u: "", n: "limes", a: "Produce" },
      { q: 1, u: "", n: "orange (zest only)", a: "Produce" },
      { q: 6, u: "cloves", n: "garlic", a: "Produce" },
      { q: 1, u: "", n: "white onion", a: "Produce" },
      { q: 1, u: "bunch", n: "cilantro", a: "Produce" },
      { q: 1, u: "tbsp", n: "dried oregano", a: "Spices" },
      { q: 2, u: "tsp", n: "cumin", a: "Spices" },
      { q: 1, u: "tsp", n: "smoked paprika", a: "Spices" },
      { q: 2, u: "tsp", n: "salt", a: "Spices" },
    ],
    steps: [
      "Dissolve the achiote paste in the juice of 2 limes — it's stiff, so mash it with a fork until smooth.",
      "Blend in garlic, orange zest, olive oil, oregano, cumin, smoked paprika, and salt.",
      "Coat the thighs, getting some marinade under the skin. 30 minutes minimum.",
      "Broil skin-side up, 6 inches from the element, 20 minutes. Then flip, 8 more. The skin should be blistered and nearly black in spots.",
      "Rest 5 minutes. Serve with raw white onion, cilantro, and the last lime.",
    ],
    notes: "Read the achiote paste label — many brands cut it with wheat flour, corn flour, or sugar. El Yucateco and Chichén Itzá are clean. Annatto is mostly color and earthiness; the citrus and oregano do the heavy lifting.",
    leftover: "Very good. Pull the meat off the bone and crisp it in a skillet.",
  },
  {
    id: "chileverde", name: "Chile Verde", sub: "Pork braised in roasted tomatillo and poblano",
    cuisine: "Mexican", time: "1 hr 15 min", active: "25 min hands-on", servings: 6,
    m: { cal: 520, p: 42, c: 7, f: 34 },
    ing: [
      { q: 3, u: "lb", n: "pork shoulder, cut in 1.5-inch cubes", a: "Meat" },
      { q: 1.5, u: "lb", n: "tomatillos, husked", a: "Produce" },
      { q: 3, u: "", n: "poblano peppers", a: "Produce" },
      { q: 2, u: "", n: "serrano peppers", a: "Produce" },
      { q: 1, u: "", n: "white onion", a: "Produce" },
      { q: 6, u: "cloves", n: "garlic", a: "Produce" },
      { q: 1, u: "bunch", n: "cilantro", a: "Produce" },
      { q: 2, u: "", n: "limes", a: "Produce" },
      { q: 2, u: "cups", n: "chicken broth", a: "Pantry" },
      { q: 2, u: "tbsp", n: "neutral oil", a: "Pantry" },
      { q: 2, u: "tsp", n: "cumin", a: "Spices" },
      { q: 1, u: "tbsp", n: "dried oregano", a: "Spices" },
      { q: 2, u: "tsp", n: "salt", a: "Spices" },
    ],
    steps: [
      "Broil the tomatillos, poblanos, serranos, half the onion, and garlic on a sheet pan until blackened in spots, about 12 minutes. Roasting is what separates this from a bland green stew — don't skip it or under-do it.",
      "Peel and seed the poblanos once they're cool enough. Blend everything with cilantro and lime juice.",
      "Meanwhile, brown the pork hard in oil, in batches. Salt as you go.",
      "Add the remaining onion, cumin, and oregano to the pot for 2 minutes.",
      "Pour in the blended salsa and the broth. Simmer uncovered 45–55 minutes until the pork is tender and the sauce has tightened around it.",
      "Finish with more lime and fresh cilantro.",
    ],
    notes: "Tomatillos run about 4g net carbs per 100g, so the sauce is where nearly all the carbs live — 7g per serving is mostly them. Worth it. This is a completely different dish from your carnitas despite using the same cut.",
    leftover: "One of the best on the list. It's better on day two and freezes cleanly.",
  },
  {
    id: "cochinita", name: "Cochinita Pibil", sub: "Yucatecan achiote pork, slow cooker",
    cuisine: "Mexican", time: "8 hr", active: "20 min hands-on", servings: 8,
    m: { cal: 400, p: 38, c: 4, f: 26 },
    ing: [
      { q: 4.5, u: "lb", n: "boneless pork shoulder", a: "Meat" },
      { q: 3, u: "oz", n: "achiote (annatto) paste", a: "Pantry" },
      { q: 4, u: "", n: "limes", a: "Produce" },
      { q: 1, u: "", n: "grapefruit", a: "Produce" },
      { q: 1, u: "", n: "orange", a: "Produce" },
      { q: 6, u: "cloves", n: "garlic", a: "Produce" },
      { q: 2, u: "", n: "red onions", a: "Produce" },
      { q: 2, u: "", n: "habanero peppers", a: "Produce" },
      { q: 0.5, u: "cup", n: "apple cider vinegar", a: "Pantry" },
      { q: 1, u: "tbsp", n: "dried oregano", a: "Spices" },
      { q: 2, u: "tsp", n: "cumin", a: "Spices" },
      { q: 1, u: "tsp", n: "ground allspice", a: "Spices" },
      { q: 1, u: "tsp", n: "black pepper", a: "Spices" },
      { q: 1, u: "tbsp", n: "salt", a: "Spices" },
    ],
    steps: [
      "Make the sour-orange substitute: juice of 3 limes, 1 grapefruit, and 1 orange. That combination lands close to true Seville orange without the sugar of sweet orange alone.",
      "Mash the achiote paste into the juice until fully dissolved. Blend in garlic, oregano, cumin, allspice, pepper, and salt.",
      "Cut the pork into large chunks, coat completely, and slow cook on low for 8 hours.",
      "Meanwhile, pickle one sliced red onion in cider vinegar with a sliced habanero and a pinch of salt. Two hours minimum — this is not a garnish, it's half the dish.",
      "Shred the pork in its juices. Broil briefly on a sheet pan if you want crisp edges.",
      "Serve with the pickled onion and habanero. Family gets tortillas.",
    ],
    notes: "Same workflow as your carnitas, completely different flavor — earthy annatto and allspice instead of citrus and cumin. Two traps: achiote paste is often cut with wheat flour and sugar (check the label), and sour orange juice sold in bottles is usually sweetened. The lime-grapefruit-orange blend avoids both.",
    leftover: "Outstanding. Crisps beautifully in a skillet, same as the carnitas.",
  },
  {
    id: "redfish", name: "Blackened Redfish", sub: "Cast iron, heavy Cajun rub, butter",
    cuisine: "Cajun", time: "20 min", active: "20 min hands-on", servings: 4, noLeftover: true,
    m: { cal: 360, p: 42, c: 1, f: 20 },
    ing: [
      { q: 4, u: "", n: "redfish fillets (6–8 oz)", a: "Seafood" },
      { q: 6, u: "tbsp", n: "butter", a: "Dairy" },
      { q: 1, u: "", n: "lemon", a: "Produce" },
      { q: 2, u: "tbsp", n: "smoked paprika", a: "Spices" },
      { q: 1, u: "tbsp", n: "garlic powder", a: "Spices" },
      { q: 1, u: "tbsp", n: "onion powder", a: "Spices" },
      { q: 1, u: "tbsp", n: "salt", a: "Spices" },
      { q: 2, u: "tsp", n: "cayenne", a: "Spices" },
      { q: 2, u: "tsp", n: "black pepper", a: "Spices" },
      { q: 2, u: "tsp", n: "white pepper", a: "Spices" },
      { q: 2, u: "tsp", n: "dried thyme", a: "Spices" },
      { q: 2, u: "tsp", n: "dried oregano", a: "Spices" },
    ],
    steps: [
      "Mix all spices into a rub. Melt the butter in a shallow dish.",
      "Preheat cast iron 8 minutes until genuinely, alarmingly hot. Vent on high or do this outside — it will smoke hard.",
      "Dip each fillet in butter, press both sides into the rub. Be heavy-handed; the crust is the dish.",
      "Cook 2–3 minutes per side. Don't move the fish until you flip it.",
      "Squeeze lemon over and serve immediately.",
    ],
    notes: "Works with chicken breast pounded thin, or drum, snapper, catfish. Make a triple batch of the rub and jar it.",
    leftover: "Reheated fish is a downgrade. Cook only what you'll eat tonight.",
  },
  {
    id: "brisket", name: "Central Texas Brisket", sub: "Salt, pepper, time",
    cuisine: "Texan", time: "10–12 hr", active: "30 min hands-on", servings: 12,
    m: { cal: 420, p: 40, c: 0, f: 28 },
    ing: [
      { q: 12, u: "lb", n: "whole packer brisket", a: "Meat" },
      { q: 0.5, u: "cup", n: "coarse black pepper (16 mesh)", a: "Spices" },
      { q: 0.5, u: "cup", n: "kosher salt", a: "Spices" },
    ],
    steps: [
      "Trim the fat cap to about a quarter inch. Leave more than feels right — it renders.",
      "Mix salt and pepper 1:1 and coat every surface heavily. Rest at room temperature 1 hour.",
      "Smoke or roast at 250°F, fat side up, until the bark is dark and set — roughly 6 hours.",
      "Wrap tightly in butcher paper or foil. Continue until a probe slides into the flat with no resistance, around 203°F. Another 4–5 hours.",
      "Rest wrapped at least 1 hour, two is better. Slice against the grain.",
    ],
    notes: "Skip commercial rubs — most have brown sugar in the top three ingredients. Sauce the family's portions; eat yours naked or with vinegar sauce. Avoid burnt ends unless you make them without the glaze.",
    leftover: "The best leftover on this list. Reheat slices in a covered pan with a splash of broth.",
  },
  {
    id: "butterchicken", name: "Butter Chicken", sub: "Tomato, cream, garam masala — built from scratch",
    cuisine: "Indian", time: "45 min", active: "45 min hands-on", servings: 6,
    m: { cal: 620, p: 48, c: 8, f: 43 },
    ing: [
      { q: 3, u: "lb", n: "boneless chicken thighs", a: "Meat" },
      { q: 0.5, u: "cup", n: "full-fat plain yogurt", a: "Dairy" },
      { q: 1.5, u: "cups", n: "heavy cream", a: "Dairy" },
      { q: 4, u: "tbsp", n: "butter", a: "Dairy" },
      { q: 6, u: "oz", n: "tomato paste", a: "Pantry" },
      { q: 0.5, u: "", n: "yellow onion", a: "Produce" },
      { q: 4, u: "cloves", n: "garlic", a: "Produce" },
      { q: 1, u: "tbsp", n: "fresh ginger", a: "Produce" },
      { q: 1, u: "", n: "lemon", a: "Produce" },
      { q: 1, u: "bunch", n: "cilantro", a: "Produce" },
      { q: 2, u: "tsp", n: "garam masala", a: "Spices" },
      { q: 2, u: "tsp", n: "cumin", a: "Spices" },
      { q: 2, u: "tsp", n: "ground coriander", a: "Spices" },
      { q: 1, u: "tsp", n: "turmeric", a: "Spices" },
      { q: 1, u: "tsp", n: "paprika", a: "Spices" },
      { q: 0.5, u: "tsp", n: "cayenne", a: "Spices" },
      { q: 1, u: "tsp", n: "salt", a: "Spices" },
    ],
    steps: [
      "Toss the chicken with yogurt, lemon juice, half the garlic and ginger, and half the spices. Marinate 30 minutes if you have it.",
      "Sear the chicken hard in batches until browned. Remove — it needn't be cooked through.",
      "Melt the butter, cook the onion 5 minutes, then remaining garlic and ginger 1 minute.",
      "Add tomato paste and remaining spices. Fry 3 minutes until the paste darkens and oil separates.",
      "Add cream and a splash of water. Return the chicken. Simmer 15 minutes.",
      "Finish with cilantro.",
    ],
    notes: "Jarred tikka masala sauces run 10–14g of sugar per serving. Building it yourself is a five-minute spice bloom and lands at 8g for the plate.",
    leftover: "Better on day two. The sauce tightens; loosen with cream.",
  },
  {
    id: "adobo", name: "Chicken Adobo", sub: "Soy, vinegar, a whole head of garlic",
    cuisine: "Filipino", time: "45 min", active: "15 min hands-on", servings: 6,
    m: { cal: 480, p: 44, c: 2, f: 32 },
    ing: [
      { q: 4, u: "lb", n: "bone-in skin-on chicken thighs", a: "Meat" },
      { q: 0.5, u: "cup", n: "soy sauce", a: "Pantry" },
      { q: 0.5, u: "cup", n: "cane or white vinegar", a: "Pantry" },
      { q: 2, u: "tbsp", n: "neutral oil", a: "Pantry" },
      { q: 1, u: "head", n: "garlic", a: "Produce" },
      { q: 6, u: "", n: "bay leaves", a: "Spices" },
      { q: 1, u: "tbsp", n: "whole black peppercorns", a: "Spices" },
    ],
    steps: [
      "Sear the chicken skin-side down in the oil until deeply browned, about 8 minutes. Remove.",
      "Cook the smashed garlic cloves in the rendered fat 1 minute.",
      "Add soy, vinegar, 1 cup water, bay, and peppercorns. Don't stir the vinegar for the first few minutes — let it cook off its sharpness.",
      "Return the chicken skin-side up. Simmer uncovered 30 minutes until the sauce thickens.",
      "Optional: broil 3 minutes to re-crisp the skin.",
    ],
    notes: "Many recipes call for brown sugar. Leave it out — it isn't traditional everywhere and the dish doesn't need it. Best effort-to-flavor ratio in the rotation.",
    leftover: "Improves markedly overnight as the garlic mellows.",
  },
  {
    id: "sheetpan", name: "Sheet-Pan Chicken Thighs", sub: "Broccoli underneath, 425°F, walk away",
    cuisine: "American", time: "45 min", active: "10 min hands-on", servings: 4,
    m: { cal: 560, p: 44, c: 6, f: 38 },
    ing: [
      { q: 8, u: "", n: "bone-in skin-on chicken thighs", a: "Meat" },
      { q: 2, u: "lb", n: "broccoli florets", a: "Produce" },
      { q: 1, u: "", n: "lemon", a: "Produce" },
      { q: 3, u: "tbsp", n: "olive oil", a: "Pantry" },
      { q: 1, u: "tbsp", n: "salt", a: "Spices" },
      { q: 2, u: "tsp", n: "black pepper", a: "Spices" },
      { q: 2, u: "tsp", n: "garlic powder", a: "Spices" },
      { q: 2, u: "tsp", n: "smoked paprika", a: "Spices" },
    ],
    steps: [
      "Heat the oven to 425°F. Pat the chicken skin completely dry — the only thing between you and crisp skin.",
      "Toss the broccoli with olive oil and half the seasoning. Spread on a sheet pan.",
      "Season the thighs heavily and set skin-side up directly on the broccoli so the fat renders into it.",
      "Roast 40 minutes without touching it.",
      "Squeeze lemon over the whole pan.",
    ],
    notes: "The cheapest and most forgiving meal here, and the one you'll fall back on with nothing left in the tank. Double the pan and it covers two fast-breaks.",
    leftover: "Skin goes soft. Reheat in the oven or air fryer, never the microwave.",
  },
  {
    id: "cuminlamb", name: "Cumin Lamb", sub: "Whole cumin seed, dried chilies, Sichuan peppercorn",
    cuisine: "Sichuan", time: "25 min", active: "25 min hands-on", servings: 4,
    m: { cal: 480, p: 36, c: 4, f: 34 },
    ing: [
      { q: 1.5, u: "lb", n: "lamb shoulder or leg, sliced thin", a: "Meat" },
      { q: 0.5, u: "", n: "yellow onion", a: "Produce" },
      { q: 4, u: "cloves", n: "garlic", a: "Produce" },
      { q: 3, u: "", n: "scallions", a: "Produce" },
      { q: 1, u: "bunch", n: "cilantro", a: "Produce" },
      { q: 2, u: "tbsp", n: "soy sauce", a: "Pantry" },
      { q: 1, u: "tbsp", n: "Shaoxing wine or dry sherry", a: "Pantry" },
      { q: 3, u: "tbsp", n: "neutral oil", a: "Pantry" },
      { q: 2, u: "tbsp", n: "whole cumin seed", a: "Spices" },
      { q: 1, u: "tbsp", n: "ground cumin", a: "Spices" },
      { q: 8, u: "", n: "dried red chilies", a: "Spices" },
      { q: 1, u: "tsp", n: "Sichuan peppercorns", a: "Spices" },
      { q: 1, u: "tsp", n: "red pepper flakes", a: "Spices" },
    ],
    steps: [
      "Toss the lamb with soy sauce and wine. Let it sit while you prep.",
      "Toast the whole cumin and Sichuan peppercorns dry, 1 minute, until fragrant. Set aside.",
      "Get carbon steel or cast iron very hot with the oil. Sear the lamb in two batches — crowding steams it.",
      "Return all the lamb. Add onion, garlic, chilies, toasted spices, ground cumin, pepper flakes. Toss hard 2 minutes.",
      "Off heat, throw in scallions and cilantro by the handful.",
    ],
    notes: "No sauce means no sugar to hunt for. On a glass top, two batches and a full 6-minute preheat — the burner cycles and can't recover heat fast.",
    leftover: "Fine reheated, but the herbs die. Add fresh cilantro and scallion.",
  },
  {
    id: "greek", name: "Greek Chicken with Tzatziki", sub: "Lemon, oregano, garlic, broiler",
    cuisine: "Greek", time: "35 min", active: "20 min hands-on", servings: 4,
    m: { cal: 540, p: 46, c: 7, f: 36 },
    ing: [
      { q: 2.5, u: "lb", n: "boneless chicken thighs", a: "Meat" },
      { q: 1.5, u: "cups", n: "full-fat Greek yogurt", a: "Dairy" },
      { q: 3, u: "", n: "lemons", a: "Produce" },
      { q: 8, u: "cloves", n: "garlic", a: "Produce" },
      { q: 1, u: "", n: "English cucumber", a: "Produce" },
      { q: 1, u: "tbsp", n: "fresh dill", a: "Produce" },
      { q: 6, u: "tbsp", n: "olive oil", a: "Pantry" },
      { q: 2, u: "tbsp", n: "dried oregano", a: "Spices" },
      { q: 2, u: "tsp", n: "salt", a: "Spices" },
      { q: 1, u: "tsp", n: "black pepper", a: "Spices" },
    ],
    steps: [
      "Marinate the chicken in 1/4 cup olive oil, juice of 2 lemons, 6 minced garlic cloves, oregano, salt, pepper. 20 minutes minimum.",
      "Grate the cucumber and squeeze it genuinely dry in a towel, or the tzatziki turns to soup.",
      "Mix cucumber with yogurt, 2 minced garlic cloves, dill, 2 tbsp olive oil, juice of the last lemon. Chill.",
      "Broil or grill the chicken 6–7 minutes per side until charred at the edges.",
      "Rest 5 minutes, slice, serve with the tzatziki.",
    ],
    notes: "The tzatziki is the reason to make this — it also works on the burgers, the lamb, and the sheet-pan chicken. Make a double batch. Family gets pita.",
    leftover: "Excellent cold, sliced over greens with the tzatziki.",
  },
  {
    id: "ribeye", name: "Ribeye with Garlic Butter", sub: "Cast iron, 15 minutes, zero decisions",
    cuisine: "American", time: "15 min", active: "15 min hands-on", servings: 2, noLeftover: true,
    m: { cal: 780, p: 58, c: 1, f: 60 },
    ing: [
      { q: 2, u: "", n: "ribeye steaks (12 oz, 1.5 inch)", a: "Meat" },
      { q: 4, u: "tbsp", n: "butter", a: "Dairy" },
      { q: 4, u: "cloves", n: "garlic", a: "Produce" },
      { q: 4, u: "sprigs", n: "fresh thyme", a: "Produce" },
      { q: 1, u: "tbsp", n: "beef tallow or avocado oil", a: "Pantry" },
      { q: 1, u: "tbsp", n: "coarse salt", a: "Spices" },
      { q: 2, u: "tsp", n: "black pepper", a: "Spices" },
    ],
    steps: [
      "Salt the steaks and leave them out 40 minutes if you can. Pat bone dry before they hit the pan.",
      "Preheat cast iron on medium 6–7 minutes. On a glass top don't blast it on high — the burner cycles and the glass can't recover heat, so a long medium preheat beats a short hot one.",
      "Sear 3 minutes per side without moving them.",
      "Add butter, smashed garlic, thyme. Tilt the pan and baste continuously 90 seconds.",
      "Rest 8 minutes. Not optional.",
    ],
    notes: "Every rotation needs one meal requiring no thought and no shopping beyond the meat counter. Pull at 130°F for medium-rare — it climbs 5 degrees resting.",
    leftover: "Reheated steak is a downgrade. Cook what you'll eat.",
  },
  {
    id: "burgers", name: "Burgers, No Bun", sub: "Bacon, cheddar, butter lettuce",
    cuisine: "American", time: "20 min", active: "20 min hands-on", servings: 4,
    m: { cal: 680, p: 48, c: 3, f: 52 },
    ing: [
      { q: 2, u: "lb", n: "80/20 ground beef", a: "Meat" },
      { q: 8, u: "slices", n: "bacon", a: "Meat" },
      { q: 4, u: "slices", n: "sharp cheddar", a: "Dairy" },
      { q: 1, u: "head", n: "butter lettuce", a: "Produce" },
      { q: 1, u: "", n: "tomato", a: "Produce" },
      { q: 0.5, u: "", n: "red onion", a: "Produce" },
      { q: 0.25, u: "cup", n: "mayonnaise", a: "Pantry" },
      { q: 2, u: "tbsp", n: "yellow mustard", a: "Pantry" },
      { q: 2, u: "tsp", n: "salt", a: "Spices" },
      { q: 1, u: "tsp", n: "black pepper", a: "Spices" },
      { q: 1, u: "tsp", n: "garlic powder", a: "Spices" },
    ],
    steps: [
      "Cook the bacon first. Reserve the fat.",
      "Form four 8-oz patties, wider than you think, with a deep thumbprint in the center. Season the outside only — salt mixed into ground beef makes it springy.",
      "Grill or sear 4 minutes per side. Cheese in the last minute, covered.",
      "Build on butter lettuce with mayo, mustard, tomato, onion, pickles, bacon.",
      "Family gets buns from the same pan.",
    ],
    notes: "Ketchup and most burger sauces are sugar-first. Mayo, mustard, and pickles are effectively free. Check the pickle label — bread-and-butter pickles are candy.",
    leftover: "Cook one extra patty and slice it cold over greens.",
  },
  {
    id: "salmon", name: "Broiled Salmon with Lemon Butter", sub: "Twelve minutes, asparagus on the same pan",
    cuisine: "American", time: "15 min", active: "15 min hands-on", servings: 4,
    m: { cal: 520, p: 46, c: 4, f: 34 },
    ing: [
      { q: 4, u: "", n: "salmon fillets (8 oz, skin on)", a: "Seafood" },
      { q: 4, u: "tbsp", n: "butter", a: "Dairy" },
      { q: 1, u: "lb", n: "asparagus", a: "Produce" },
      { q: 2, u: "", n: "lemons", a: "Produce" },
      { q: 3, u: "cloves", n: "garlic", a: "Produce" },
      { q: 2, u: "tbsp", n: "fresh dill or parsley", a: "Produce" },
      { q: 2, u: "tbsp", n: "olive oil", a: "Pantry" },
      { q: 2, u: "tsp", n: "salt", a: "Spices" },
      { q: 1, u: "tsp", n: "black pepper", a: "Spices" },
    ],
    steps: [
      "Heat the broiler with a rack 6 inches below. Line a sheet pan with foil.",
      "Toss the asparagus with olive oil, salt, pepper. Broil 3 minutes alone.",
      "Melt the butter with minced garlic and the juice of one lemon.",
      "Add the salmon skin-side down, season, spoon over the garlic butter. Broil 8–9 minutes — no flipping.",
      "Finish with dill and lemon wedges.",
    ],
    notes: "Fastest complete meal here and a different fat profile from the redfish — worth having both. Done at 125–130°F; it carries over.",
    leftover: "Good cold, flaked over greens. Don't reheat it.",
  },
  {
    id: "shakshuka", name: "Shakshuka with Sausage", sub: "Eggs poached in spiced tomato, feta on top",
    cuisine: "North African", time: "30 min", active: "30 min hands-on", servings: 4,
    m: { cal: 560, p: 38, c: 9, f: 40 },
    ing: [
      { q: 8, u: "", n: "large eggs", a: "Dairy" },
      { q: 6, u: "oz", n: "feta", a: "Dairy" },
      { q: 1, u: "lb", n: "spicy Italian sausage or merguez", a: "Meat" },
      { q: 28, u: "oz", n: "crushed tomatoes", a: "Pantry" },
      { q: 2, u: "tbsp", n: "harissa", a: "Pantry" },
      { q: 3, u: "tbsp", n: "olive oil", a: "Pantry" },
      { q: 1, u: "", n: "yellow onion", a: "Produce" },
      { q: 1, u: "", n: "red bell pepper", a: "Produce" },
      { q: 4, u: "cloves", n: "garlic", a: "Produce" },
      { q: 1, u: "bunch", n: "parsley or cilantro", a: "Produce" },
      { q: 2, u: "tsp", n: "cumin", a: "Spices" },
      { q: 2, u: "tsp", n: "smoked paprika", a: "Spices" },
      { q: 1, u: "tsp", n: "ground coriander", a: "Spices" },
      { q: 0.5, u: "tsp", n: "cayenne", a: "Spices" },
      { q: 1, u: "tsp", n: "salt", a: "Spices" },
    ],
    steps: [
      "Brown the sausage in olive oil in a wide skillet, breaking it up. Leave the fat.",
      "Add onion and bell pepper, cook 6 minutes. Then garlic and all the spices — 1 minute until fragrant.",
      "Add crushed tomatoes, harissa, salt. Simmer 10 minutes until it holds a spoon track.",
      "Make eight wells and crack an egg into each. Cover, cook 6–8 minutes until whites set and yolks are loose.",
      "Crumble feta over and scatter herbs. Serve from the pan.",
    ],
    notes: "The sausage is the modification — classic shakshuka lands around 15g protein, which doesn't work for breaking a fast. With sausage and eight eggs you're at 38g.",
    leftover: "The tomato base keeps for days; poach fresh eggs into it each time.",
  },
];

/* ============================================================
   SIDES
   ============================================================ */
const SIDES = [
  { id: "cauli-rice", n: "Cauliflower rice", m: { cal: 60, p: 2, c: 3, f: 4 }, how: "Butter, salt, 6 min in a hot pan. Don't cover it or it steams.",
    ing: [{ q: 12, u: "oz", n: "frozen cauliflower rice", a: "Produce" }, { q: 1, u: "tbsp", n: "butter", a: "Dairy" }] },
  { id: "sauteed-spinach", n: "Sautéed spinach", m: { cal: 90, p: 3, c: 1, f: 8 }, how: "Garlic in olive oil, spinach by the fistful, 2 min. Finish with lemon.",
    ing: [{ q: 10, u: "oz", n: "baby spinach", a: "Produce" }, { q: 2, u: "cloves", n: "garlic", a: "Produce" }, { q: 2, u: "tbsp", n: "olive oil", a: "Pantry" }] },
  { id: "broiled-asparagus", n: "Broiled asparagus", m: { cal: 80, p: 3, c: 2, f: 7 }, how: "Oil, salt, broiler 6 min. Char the tips.",
    ing: [{ q: 1, u: "lb", n: "asparagus", a: "Produce" }, { q: 2, u: "tbsp", n: "olive oil", a: "Pantry" }] },
  { id: "roasted-broccoli", n: "Roasted broccoli", m: { cal: 100, p: 4, c: 4, f: 7 }, how: "425°F, 22 min, don't crowd the pan. Browning is the point.",
    ing: [{ q: 1, u: "lb", n: "broccoli florets", a: "Produce" }, { q: 2, u: "tbsp", n: "olive oil", a: "Pantry" }] },
  { id: "green-beans-bacon", n: "Green beans with bacon", m: { cal: 140, p: 6, c: 5, f: 11 }, how: "Render bacon, beans into the fat, 8 min covered then 3 uncovered.",
    ing: [{ q: 1, u: "lb", n: "green beans", a: "Produce" }, { q: 4, u: "slices", n: "bacon", a: "Meat" }] },
  { id: "cauli-mash", n: "Cauliflower mash", m: { cal: 130, p: 4, c: 5, f: 10 }, how: "Steam soft, drain hard, blend with butter and cream. Wet cauliflower makes wet mash.",
    ing: [{ q: 1, u: "head", n: "cauliflower", a: "Produce" }, { q: 3, u: "tbsp", n: "butter", a: "Dairy" }, { q: 0.25, u: "cup", n: "heavy cream", a: "Dairy" }] },
  { id: "charred-cabbage", n: "Charred cabbage wedges", m: { cal: 110, p: 2, c: 4, f: 9 }, how: "Thick wedges, oil, 450°F for 30 min. Deeply underrated.",
    ing: [{ q: 1, u: "head", n: "green cabbage", a: "Produce" }, { q: 3, u: "tbsp", n: "olive oil", a: "Pantry" }] },
  { id: "mexican-slaw", n: "Mexican slaw", m: { cal: 120, p: 2, c: 4, f: 11 }, how: "Shredded cabbage, crema, lime, cilantro, pinch of cumin. Ten minutes ahead so it softens.",
    ing: [{ q: 0.5, u: "head", n: "green cabbage", a: "Produce" }, { q: 1, u: "", n: "lime", a: "Produce" }, { q: 0.33, u: "cup", n: "Mexican crema", a: "Dairy" }] },
  { id: "elote-cauli", n: "Elote-style cauliflower", m: { cal: 160, p: 5, c: 5, f: 13 }, how: "Roast florets hard, then mayo, cotija, chili powder, lime.",
    ing: [{ q: 1, u: "head", n: "cauliflower", a: "Produce" }, { q: 3, u: "tbsp", n: "mayonnaise", a: "Pantry" }, { q: 2, u: "oz", n: "cotija", a: "Dairy" }, { q: 1, u: "", n: "lime", a: "Produce" }] },
  { id: "green-salad", n: "Green salad", m: { cal: 90, p: 1, c: 3, f: 9 }, how: "Olive oil, red wine vinegar, salt. Dress at the table, not ahead.",
    ing: [{ q: 5, u: "oz", n: "mixed greens", a: "Produce" }, { q: 2, u: "tbsp", n: "olive oil", a: "Pantry" }, { q: 1, u: "tbsp", n: "red wine vinegar", a: "Pantry" }] },
  { id: "roasted-mushrooms", n: "Roasted mushrooms", m: { cal: 90, p: 3, c: 3, f: 7 }, how: "Butter, thyme, high heat. Salt at the end or they weep.",
    ing: [{ q: 1, u: "lb", n: "cremini mushrooms", a: "Produce" }, { q: 2, u: "tbsp", n: "butter", a: "Dairy" }] },
  { id: "creamed-spinach", n: "Creamed spinach", m: { cal: 180, p: 5, c: 5, f: 16 }, how: "Wilt, squeeze dry, then cream and parmesan. Squeezing is the whole trick.",
    ing: [{ q: 16, u: "oz", n: "frozen spinach", a: "Produce" }, { q: 0.5, u: "cup", n: "heavy cream", a: "Dairy" }, { q: 2, u: "oz", n: "parmesan", a: "Dairy" }] },
];

/* ============================================================
   ADD-ONS
   ============================================================ */
const ADDONS = [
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

/* ============================================================
   SNACKS — the 2:30pm slot
   ============================================================ */
const SNACKS = [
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

/* ============================================================
   STANDALONE FAST-BREAKS — for days with no leftovers
   ============================================================ */
const FASTBREAKS = [
  { id: "eggs-sausage", n: "4 eggs, sausage, half an avocado", m: { cal: 640, p: 45, c: 4, f: 50 }, how: "Fry the eggs in the sausage fat. Ten minutes.",
    ing: [{ q: 4, u: "", n: "eggs", a: "Dairy" }, { q: 4, u: "oz", n: "breakfast sausage", a: "Meat" }, { q: 1, u: "", n: "avocado", a: "Produce" }] },
  { id: "rotisserie-spinach", n: "Rotisserie chicken over spinach", m: { cal: 520, p: 55, c: 4, f: 30 }, how: "No cooking. Olive oil, parmesan, lemon, black pepper.",
    ing: [{ q: 1, u: "", n: "rotisserie chicken", a: "Meat" }, { q: 5, u: "oz", n: "baby spinach", a: "Produce" }, { q: 2, u: "oz", n: "parmesan", a: "Dairy" }] },
  { id: "double-tuna", n: "Two tuna pouches, mayo, pickles", m: { cal: 480, p: 50, c: 2, f: 30 }, how: "Desk-proof. Zero prep, no smell if you use pouches.",
    ing: [{ q: 2, u: "", n: "tuna pouches", a: "Pantry" }, { q: 3, u: "tbsp", n: "mayonnaise", a: "Pantry" }] },
  { id: "shake-eggs-cheese", n: "Shake, 3 eggs, cheese", m: { cal: 520, p: 48, c: 5, f: 32 }, how: "The emergency option. Nothing to cook but the eggs.",
    ing: [{ q: 1, u: "scoop", n: "whey protein", a: "Pantry" }, { q: 3, u: "", n: "eggs", a: "Dairy" }, { q: 2, u: "oz", n: "cheddar", a: "Dairy" }] },
];


/* ---------- helpers ---------- */
const FR = [[0.125, "⅛"], [0.25, "¼"], [0.333, "⅓"], [0.5, "½"], [0.667, "⅔"], [0.75, "¾"]];
function fmt(n) {
  if (!n) return "";
  const w = Math.floor(n), fr = n - w;
  if (fr < 0.05) return String(w);
  const hit = FR.find(([v]) => Math.abs(fr - v) < 0.05);
  if (hit) return w > 0 ? `${w}${hit[1]}` : hit[1];
  return (Math.round(n * 10) / 10).toString();
}
/* ============================================================
   INGREDIENT NORMALIZATION
   The shopping list must never split one item across two lines
   because of plurals, unit choice, or how it gets cut.
   ============================================================ */

/* plural unit forms collapse to singular */
const UNIT_ALIAS = { cups: "cup", stalks: "stalk", slices: "slice", cloves: "clove",
  sprigs: "sprig", cans: "can", jars: "jar", heads: "head", tins: "tin", scoops: "scoop", bunches: "bunch" };

/* volume in teaspoons, weight in ounces */
const VOL = { tsp: 1, tbsp: 3, cup: 48 };
const WT = { oz: 1, lb: 16 };

/* raw name -> canonical name, plus the prep detail we don't want to lose */
const CANON = {
  // meat: buy the cut, cut it however the recipe wants
  "boneless pork shoulder": ["pork shoulder"],
  "pork shoulder, cut in 1.5-inch cubes": ["pork shoulder", "cubed"],
  "pork shoulder, sliced thin": ["pork shoulder", "sliced thin"],
  "boneless skinless chicken thighs": ["boneless chicken thighs"],
  "chicken breast, sliced": ["chicken breast", "sliced"],
  "beef sirloin or chuck, sliced thin": ["beef sirloin", "sliced thin"],
  "beef sirloin or ribeye, cubed": ["beef sirloin", "cubed"],
  "beef sirloin, cut in 1-inch cubes": ["beef sirloin", "cubed"],
  "lamb shoulder or leg, sliced thin": ["lamb shoulder", "sliced thin"],
  "beef sticks (no sugar added)": ["beef stick (no sugar added)"],
  "provolone or cheddar": ["cheddar"],
  "sharp cheddar": ["cheddar"],
  // produce plurals
  limes: ["lime"], lemons: ["lemon"], "jalapeños": ["jalapeño"], "red onions": ["red onion"],
  "orange (zest only)": ["orange", "zest only"],
  "Thai chilies": ["Thai chili"], "habanero peppers": ["habanero pepper"],
  "poblano peppers": ["poblano pepper"], "serrano peppers": ["serrano pepper"],
  "roma tomatoes": ["tomato"], "tomatoes, husked": ["tomatillo"], "tomatillos, husked": ["tomatillo"],
  "cremini mushrooms": ["mushrooms"],
  "flat-leaf parsley": ["parsley"], "parsley or cilantro": ["cilantro"],
  "fresh dill or parsley": ["fresh dill"], "Thai or holy basil": ["Thai basil"],
  "butter lettuce": ["lettuce (butter or red leaf)"],
  "butter or red leaf lettuce": ["lettuce (butter or red leaf)"],
  "red leaf lettuce": ["lettuce (butter or red leaf)"],
  "red leaf or butter lettuce": ["lettuce (butter or red leaf)"],
  "broccoli florets": ["broccoli"],
  // dairy
  "large eggs": ["eggs"],
  "full-fat plain yogurt": ["full-fat Greek yogurt"],
  "cotija or queso fresco": ["cotija"],
  "Mexican crema or sour cream": ["Mexican crema"],
  // pantry
  "tuna pouches": ["tuna pouch"],
  "cane or white vinegar": ["white vinegar"],
  "Shaoxing wine or dry sherry": ["Shaoxing wine"],
  "beef tallow or avocado oil": ["avocado oil"],
  // spices
  "coarse salt": ["salt (kosher or coarse)"], "kosher salt": ["salt (kosher or coarse)"],
  salt: ["salt (kosher or coarse)"],
  "coarse black pepper": ["black pepper"], "coarse black pepper (16 mesh)": ["black pepper", "16 mesh"],
  "ground cumin": ["cumin"],
  "fresh ginger or galangal": ["fresh ginger"],
};

/* cross-dimension bridges: how many of the source unit make one target unit */
const BRIDGE = {
  bacon: { to: "lb", from: { slice: 1 / 16 } },              // a slice is about an ounce
  garlic: { to: "clove", from: { head: 12 } },
  "baby spinach": { to: "oz", from: { cup: 1 } },            // a cup of loose leaf is about an ounce
  "green beans": { to: "lb", from: { cup: 0.25 } },
  "salsa verde": { to: "cup", from: { jar: 2 } },
  "achiote (annatto) paste": { to: "oz", from: { tbsp: 0.5 } },
  "bone-in skin-on chicken thighs": { to: "lb", from: { "": 0.375 } },
  cheddar: { to: "oz", from: { slice: 1 } },
  "dill pickles": { to: "jar", from: { "": 0.1 } },
};

function normalize(i) {
  const [name, prep] = CANON[i.n] || [i.n, null];
  let unit = UNIT_ALIAS[i.u] || i.u;
  let qty = i.q;
  const b = BRIDGE[name];
  if (b && unit !== b.to && b.from[unit] !== undefined) { qty = qty * b.from[unit]; unit = b.to; }
  // collapse compatible measuring units to a base so they can be summed
  let dim = "count";
  if (VOL[unit] !== undefined) { qty *= VOL[unit]; unit = "tsp"; dim = "vol"; }
  else if (WT[unit] !== undefined) { qty *= WT[unit]; unit = "oz"; dim = "wt"; }
  return { aisle: i.a, name, unit, qty, dim, prep };
}

/* scale a total back up to whatever unit reads best in a store aisle */
const round = (n, step) => Math.round(n / step) * step;

function plural(name, q) {
  if (q <= 1) return name;
  const head = name.split(" (")[0], tail = name.includes(" (") ? name.slice(head.length) : "";
  if (/s$/.test(head)) return name;                       // already plural — leave it alone
  if (/(x|ch|sh)$/.test(head)) return head + "es" + tail;
  if (/o$/.test(head)) return head + "es" + tail;
  if (/y$/.test(head) && !/[aeiou]y$/.test(head)) return head.slice(0, -1) + "ies" + tail;
  return head + "s" + tail;
}

function pretty(qty, unit, dim, name) {
  if (dim === "vol") {
    if (qty >= 24) { const c = round(qty / 48, 0.25); return [c, c > 1 ? "cups" : "cup", name]; }
    if (qty >= 3) return [round(qty / 3, 0.5), "tbsp", name];
    return [round(qty, 0.25), "tsp", name];
  }
  if (dim === "wt") {
    if (qty >= 16) return [round(qty / 16, 0.25), "lb", name];
    return [round(qty, 1), "oz", name];
  }
  // countable: garlic reads better in heads, and bare counts pluralize the name
  if (name === "garlic" && unit === "clove") {
    const heads = Math.ceil(qty / 12);
    return [heads, heads > 1 ? "heads" : "head", `garlic (about ${Math.round(qty)} cloves)`];
  }
  const q = round(qty, 0.25);
  if (!unit) return [q, "", plural(name, q)];
  return [q, q > 1 && !unit.endsWith("s") ? unit + "s" : unit, name];
}

const rec = (id) => RECIPES.find((r) => r.id === id);
const side = (id) => SIDES.find((s) => s.id === id);
const addon = (id) => ADDONS.find((a) => a.id === id);
const snk = (id) => SNACKS.find((s) => s.id === id);
const fbrk = (id) => FASTBREAKS.find((f) => f.id === id);
const fam = (id) => FAMILY.find((f) => f.id === id);
const zero = () => ({ cal: 0, p: 0, c: 0, f: 0 });
const add = (a, b) => ({ cal: a.cal + b.cal, p: a.p + b.p, c: a.c + b.c, f: a.f + b.f });

const scale = (m, k) => ({ cal: m.cal * k, p: m.p * k, c: m.c * k, f: m.f * k });

function plateMacros(d) {
  let m = rec(d.id) ? { ...rec(d.id).m } : zero();
  d.sides.forEach((s) => side(s) && (m = add(m, side(s).m)));
  d.addons.forEach((a) => addon(a) && (m = add(m, addon(a).m)));
  return scale(m, d.p || 1);
}
function fbMacros(fb, p) {
  if (!fb) return zero();
  const base = (fb.k === "left" || fb.k === "rec")
    ? (rec(fb.id) ? { ...rec(fb.id).m } : zero())
    : (fbrk(fb.id) ? { ...fbrk(fb.id).m } : zero());
  return scale(base, p || 1);
}
/* ---------- travel ----------
   A trip runs from one meal to another, not one day to another: you can be home
   for Tuesday lunch and gone by Tuesday dinner. Meals are indexed in order so a
   range can be expressed as a span. */
const SLOTS = ["fb", "snack", "dinner"];
const SLOT_LABEL = { fb: "11am", snack: "2:30pm", dinner: "dinner" };
const mealIndex = (dayIdx, slot) => dayIdx * 3 + SLOTS.indexOf(slot);
const mealKey = (dayIdx, slot) => `${dayIdx}:${slot}`;

function awaySet(fromDay, fromSlot, toDay, toSlot) {
  const a = mealIndex(fromDay, fromSlot), b = mealIndex(toDay, toSlot);
  const o = {};
  if (b < a) return o;
  for (let n = a; n <= b; n++) o[mealKey(Math.floor(n / 3), SLOTS[n % 3])] = true;
  return o;
}

/* Signature of the travel inputs a plan was built for. builtFor holds the
   signature at generation time; planStale compares it to the live inputs.
   Initial builtFor must come from this same helper, or the format drifts and
   the stale bar shows on a fresh load with no travel set. */
const signature = (a, fc) => JSON.stringify(Object.keys(a).sort()) + "|" + fc;

/* ---------- dates ---------- */
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const parseISO = (t) => { const [y, m, dd] = t.split("-").map(Number); return new Date(y, m - 1, dd); };
const addDays = (t, n) => { const d = parseISO(t); d.setDate(d.getDate() + n); return iso(d); };
const todayISO = () => iso(new Date());
/* upcoming Sunday, or today if today is Sunday */
const comingSunday = () => { const d = new Date(); d.setDate(d.getDate() + ((7 - d.getDay()) % 7)); return iso(d); };
const shortDate = (t) => parseISO(t).toLocaleDateString(undefined, { month: "short", day: "numeric" });
const longDate = (t) => parseISO(t).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });

/* macros as planned, skipping any meal he's away for */
function dayMacros(d, away, di) {
  const gone = (slot) => away && di !== undefined && away[mealKey(di, slot)];
  let m = gone("fb") ? zero() : fbMacros(d.fb, d.pfb);
  if (snk(d.snack) && !gone("snack")) m = add(m, snk(d.snack).m);
  if (!gone("dinner")) m = add(m, plateMacros(d.dinner));
  return m;
}
const mealsAway = (away, di) => SLOTS.filter((sl) => away[mealKey(di, sl)]).length;



/* ============================================================
   PANTRY STAPLES
   Things you already own. They stay off the weekly list unless
   a week burns through an unusual amount, which flags a check.
   ============================================================ */

/* How much use in one week warrants checking the jar. One flat number doesn't work:
   3 tbsp of berbere is a lot, 3 tbsp of olive oil is Tuesday. Bulk liquids get a
   higher bar, and countable things depend on whether you buy them by the jar. */
const BULK = new Set([
  "olive oil", "neutral oil", "avocado oil", "toasted sesame oil",
  "soy sauce", "fish sauce", "mayonnaise", "salt (kosher or coarse)", "black pepper",
  "apple cider vinegar", "red wine vinegar", "rice vinegar (unseasoned)", "white vinegar",
]);
const JAR_UNITS = new Set(["jar", "can", "tin", "bottle", "head", "scoop"]);

function verifyThreshold(item) {
  if (item.dim === "vol") return BULK.has(item.name) ? 48 : 9;   // 1 cup vs 3 tbsp
  if (item.dim === "wt") return BULK.has(item.name) ? 16 : 4;    // 1 lb vs 4 oz
  return JAR_UNITS.has(item.unit) ? 1 : 10;
}
const needsCheck = (i) => i.q >= verifyThreshold(i);

/* shelf-stable seasonings and condiments — assumed on hand by default.
   Everything else in Pantry is a consumable and gets bought every week. */
const STAPLE_DEFAULTS = [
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

/* every Pantry/Spices item in the database, canonicalized — the audit list */
const STAPLE_CANDIDATES = (() => {
  const seen = new Map();
  const eat = (arr) => arr.forEach((x) => (x.ing || []).forEach((i) => {
    if (i.a !== "Pantry" && i.a !== "Spices") return;
    const nz = normalize(i);
    if (!seen.has(nz.name)) seen.set(nz.name, nz.aisle);
  }));
  eat(RECIPES); eat(SIDES); eat(ADDONS); eat(SNACKS); eat(FASTBREAKS);
  return [...seen.entries()].map(([name, aisle]) => ({ name, aisle }))
    .sort((a, b) => a.aisle.localeCompare(b.aisle) || a.name.localeCompare(b.name));
})();

const defaultPantry = () => {
  const o = {};
  STAPLE_CANDIDATES.forEach(({ name }) => { o[name] = STAPLE_DEFAULTS.includes(name); });
  return o;
};

/* ============================================================
   PLAN GENERATION
   Builds a week from the database: batch cook up front, leftovers
   chained into fast-breaks, portions solved against the targets.
   ============================================================ */

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/* how long it actually takes standing at the stove */
const activeMin = (r) => parseInt(r.active, 10) || 30;

/* Wall-clock time, which is a different constraint. A slow cooker you start before
   work is a fine Tuesday; a brisket that needs twelve hours at 250°F is not. */
function totalMin(r) {
  const t = r.time.replace("–", "-");
  const hr = t.match(/([\d.]+)(?:-([\d.]+))?\s*hr/);
  const mn = t.match(/([\d.]+)\s*min/);
  return (hr ? parseFloat(hr[2] || hr[1]) * 60 : 0) + (mn ? parseFloat(mn[1]) : 0);
}
const WEEKNIGHT_WALL_CAP = 540;   // 9 hours — slow cooker yes, all-day smoke no

/* which sides belong with which kitchen */
const SIDE_MAP = {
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

const ADDON_MAP = {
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
const FAMILY_MAP = {
  Mexican: ["corn-tortillas"], "Tex-Mex": ["corn-tortillas", "beans"],
  Thai: ["rice"], Vietnamese: ["vermicelli"], Korean: ["rice"], Sichuan: ["rice"],
  Indian: ["naan"], Filipino: ["rice"], Ethiopian: ["injera"],
  Greek: ["pita"], "North African": ["pita"], Cajun: ["rice"],
  Texan: ["rolls"], American: ["potatoes"],
};

/* seeded shuffle so Regenerate gives a different week each press */
function rngFrom(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const shuffled = (arr, rnd) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

/* Solve portions for one day against the targets.
   `present` says which meals he's actually home for. Targets scale to that —
   a day where he only eats dinner shouldn't try to cram 175g into one plate,
   and the carb ceiling scales too so there's headroom for whatever he eats out. */
function solveDay(fbM, plateM, calTarget = CAL_TARGET, present = { fb: 1, snack: 1, dinner: 1 }) {
  const n = (present.fb ? 1 : 0) + (present.snack ? 1 : 0) + (present.dinner ? 1 : 0);
  if (n === 0) return { score: 0, ok: true, snack: SNACKS[0].id, pfb: 1, p: 1 };
  const k = n / 3;
  const pTgt = PROTEIN_TARGET * k, calTgt = calTarget * k, carbCap = CARB_CEILING * k;
  let best = null;
  const snackOpts = present.snack ? SNACKS : [{ id: SNACKS[0].id, m: zero() }];
  for (const s of snackOpts) {
    for (let pfb = 1; pfb <= 3; pfb += 0.25) {
      for (let p = 1; p <= 3; p += 0.25) {
        const fw = present.fb ? pfb : 0, dw = present.dinner ? p : 0;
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

/* Try one dinner against one fast-break, shedding sides if the carb ceiling bites. */
function buildDay(r, fb, rnd, calTarget = CAL_TARGET, present = { fb: 1, snack: 1, dinner: 1 }) {
  const sidePool = SIDE_MAP[r.cuisine] || ["green-salad"];
  const addPool = ADDON_MAP[r.cuisine] || [];
  const s1 = shuffled(sidePool, rnd).slice(0, 1);
  const a1 = addPool.length ? shuffled(addPool, rnd).slice(0, 1) : [];
  const combos = [{ sides: s1, addons: a1 }, { sides: s1, addons: [] }, { sides: [], addons: [] }];
  const fbM = fb.k === "left" ? rec(fb.id).m : fbrk(fb.id).m;
  let fallback = null;
  for (const cb of combos) {
    let m = { ...r.m };
    cb.sides.forEach((x) => side(x) && (m = add(m, side(x).m)));
    cb.addons.forEach((x) => addon(x) && (m = add(m, addon(x).m)));
    const sol = solveDay(fbM, m, calTarget, present);
    if (!sol) continue;
    const day = { ...cb, ...sol, fb };
    if (sol.ok) return day;
    if (!fallback || sol.score < fallback.score) fallback = day;
  }
  return fallback;
}

function generateWeek(seed, lastSeen = {}, calTarget = CAL_TARGET, away = {}, famCooks = true) {
  const rnd = rngFrom(seed);
  const pool = shuffled(RECIPES, rnd);
  /* higher = longer since it was cooked; never-cooked sorts first */
  const stale = (r) => (lastSeen[r.id] === undefined ? 99 : lastSeen[r.id]);
  const reheats = (r) => !r.noLeftover;

  /* A night he's away and the family isn't cooking has no meal at all —
     don't pick a dish, don't burn one from the rotation. */
  const skipDinner = (i) => !!away[mealKey(i, "dinner")] && !famCooks;

  const chosen = [];
  DAYS.forEach((day, i) => {
    if (skipDinner(i)) { chosen.push(null); return; }
    const weekend = day === "Sun" || day === "Sat";
    const prevId = [...chosen].reverse().find(Boolean);
    const prevCuisine = prevId ? rec(prevId).cuisine : null;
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
  const claimCount = {};
  /* is this dinner actually going to be cooked? */
  const cooked = (j) => !(away[mealKey(j, "dinner")] && !famCooks);

  const week = DAYS.map((day, i) => {
    const present = { fb: !away[mealKey(i, "fb")], snack: !away[mealKey(i, "snack")], dinner: !away[mealKey(i, "dinner")] };
    if (skipDinner(i)) {
      const fbOpt = present.fb ? { k: "fb", id: shuffled(FASTBREAKS, rnd)[0].id } : { k: "fb", id: FASTBREAKS[0].id };
      const sol = present.fb || present.snack
        ? solveDay(fbrk(fbOpt.id).m, zero(), calTarget, { ...present, dinner: false })
        : { snack: SNACKS[0].id, pfb: 1, p: 1 };
      return { day, fb: fbOpt, pfb: sol.pfb, snack: sol.snack,
        dinner: { id: null, skip: true, p: 1, sides: [], addons: [], family: [] } };
    }
    const r = rec(chosen[i]);
    const options = [];
    for (let j = i - 1; j >= 0; j--) {
      if (!chosen[j]) continue;                 // nothing was cooked that night
      const cand = rec(chosen[j]);
      if (!reheats(cand)) continue;
      if (!cooked(j)) continue;                 // never plan around food nobody made
      if (i - j > 3) continue;                  // four-day-old leftovers aren't a meal
      if ((claimCount[cand.id] || 0) >= 2) continue;
      options.push({ k: "left", id: cand.id });
    }
    shuffled(FASTBREAKS, rnd).forEach((f) => options.push({ k: "fb", id: f.id }));

    let picked = null, fallback = null;
    for (const fb of options) {
      const built = buildDay(r, fb, rnd, calTarget, present);
      if (!built) continue;
      if (built.ok) { picked = built; break; }
      if (!fallback || built.score < fallback.score) fallback = built;
    }
    const chosenDay = picked || fallback || { sides: [], addons: [], snack: "shake", pfb: 1, p: 1, fb: options[0] };
    if (chosenDay.fb.k === "left" && present.fb) claimCount[chosenDay.fb.id] = (claimCount[chosenDay.fb.id] || 0) + 1;

    return {
      day, fb: chosenDay.fb, pfb: chosenDay.pfb, snack: chosenDay.snack,
      dinner: { id: r.id, p: chosenDay.p, sides: chosenDay.sides, addons: chosenDay.addons,
        family: FAMILY_MAP[r.cuisine] || [] },
    };
  });
  return week;
}

/* Swap one day for a different dish without disturbing the rest of the week.
   Planner behaviour: when Wednesday goes sideways, you replan Wednesday. */
function regenerateDay(week, i, seed, calTarget = CAL_TARGET, away = {}, famCooks = true) {
  const rnd = rngFrom(seed);
  const day = week[i];
  if (away[mealKey(i, "dinner")] && !famCooks) return day;   // nothing to reroll
  const weekend = day.day === "Sun" || day.day === "Sat";
  const used = new Set(week.map((d, x) => (x === i ? null : d.dinner.id)).filter(Boolean));
  const neighbours = [week[i - 1], week[i + 1]].filter((d) => d && d.dinner.id).map((d) => rec(d.dinner.id).cuisine);

  const cands = shuffled(RECIPES, rnd).filter((r) => {
    if (used.has(r.id) || r.id === day.dinner.id) return false;
    if (!weekend && (activeMin(r) > 45 || totalMin(r) > WEEKNIGHT_WALL_CAP)) return false;
    if (neighbours.includes(r.cuisine)) return false;
    return true;
  });
  const pool = cands.length ? cands : shuffled(RECIPES, rnd).filter((r) => !used.has(r.id));

  const present = { fb: !away[mealKey(i, "fb")], snack: !away[mealKey(i, "snack")], dinner: !away[mealKey(i, "dinner")] };
  const fbOptions = [day.fb, ...shuffled(FASTBREAKS, rnd).map((f) => ({ k: "fb", id: f.id }))];
  for (const r of pool) {
    for (const fb of fbOptions) {
      if (fb.k === "left") {
        const src = week.findIndex((d, x) => x < i && d.dinner.id && d.dinner.id === fb.id);
        if (src < 0 || i - src > 3 || (away[mealKey(src, "dinner")] && !famCooks)) continue;
      }
      const built = buildDay(r, fb, rnd, calTarget, present);
      if (built && built.ok) {
        return { ...day, fb: built.fb, pfb: built.pfb, snack: built.snack,
          dinner: { id: r.id, p: built.p, sides: built.sides, addons: built.addons,
            family: FAMILY_MAP[r.cuisine] || [] } };
      }
    }
  }
  return day;
}

const CSS = `
        @import url('https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@75..125,400..900&family=Newsreader:opsz,wght@6..72,300..600&family=JetBrains+Mono:wght@400;500;700&display=swap');
        :root{--bone:#E3E0D4;--card:#F3F1E9;--iron:#1B1913;--ash:#7C776A;--ancho:#8E2F1E;--cumin:#B0741A;--herb:#4E6B2A;--line:#C8C4B4;}
        *{box-sizing:border-box;}
        .app{background:var(--bone);color:var(--iron);min-height:100vh;font-family:'Newsreader',Georgia,serif;font-size:17px;line-height:1.55;padding-bottom:60px;}
        h1,h2,h3,.eyebrow,.tab,.chip,.ing-aisle,.macro-l,.rail-num,.rail-lab,.ing-q,.sel,.step-n,.slot-k,.list-aisle,.dayname,.sublab,.simple-t,.linkbtn,.pill,.item-q,.list-ct,.summary,.sheet-meta,.tag-mine{font-family:'Archivo',system-ui,sans-serif;}
        .mast{border-bottom:2px solid var(--iron);padding:24px 20px 0;max-width:1000px;margin:0 auto;}
        .mast-top{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap;}
        .mast h1{font-size:clamp(28px,6vw,44px);font-weight:800;font-stretch:120%;letter-spacing:-.02em;line-height:.95;margin:0;text-transform:uppercase;}
        .mast h1 em{font-style:normal;color:var(--ancho);}
        .mast-note{font-family:'JetBrains Mono',monospace;font-size:11px;color:var(--ash);text-transform:uppercase;letter-spacing:.07em;text-align:right;max-width:250px;}
        .tabs{display:flex;margin-top:20px;}
        .tab{background:none;border:none;border-bottom:3px solid transparent;padding:10px 15px 9px;font-size:12px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--ash);cursor:pointer;font-stretch:110%;}
        .tab:hover{color:var(--iron);}
        .tab[data-on="1"]{color:var(--iron);border-bottom-color:var(--ancho);}
        .tab-ct{font-family:'JetBrains Mono',monospace;font-size:10px;color:var(--ancho);margin-left:5px;}
        .wrap{max-width:1000px;margin:0 auto;padding:22px 20px 0;}
        .summary{display:flex;gap:20px;flex-wrap:wrap;align-items:center;font-family:'JetBrains Mono',monospace;font-size:11px;color:var(--ash);text-transform:uppercase;letter-spacing:.06em;padding-bottom:15px;border-bottom:1px solid var(--line);margin-bottom:18px;}
        .summary b{color:var(--iron);}
        .linkbtn{background:none;border:none;color:var(--ancho);cursor:pointer;font-family:'JetBrains Mono',monospace;font-size:11px;text-transform:uppercase;letter-spacing:.06em;padding:0;}
        .linkbtn:hover{text-decoration:underline;}
        .day{background:var(--card);border:1px solid var(--line);margin-bottom:9px;}
        .day[data-open="1"]{border-color:var(--iron);}
        .day-head{display:flex;align-items:center;gap:13px;padding:13px 15px;cursor:pointer;flex-wrap:wrap;}
        .dayname{font-size:13px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;width:36px;flex-shrink:0;}
        .day-sum{flex:1;min-width:150px;font-size:15px;color:var(--ash);line-height:1.35;}
        .day-sum b{color:var(--iron);font-weight:400;font-style:italic;}
        .pills{display:flex;gap:6px;flex-shrink:0;}
        .pill{padding:3px 7px;border:1px solid var(--line);white-space:nowrap;font-family:'JetBrains Mono',monospace;font-size:10.5px;}
        .pill-c{color:var(--ancho);border-color:var(--ancho);}
        .pill-p{color:var(--herb);border-color:var(--herb);}
        .pill-bad{color:var(--card);background:var(--ancho);border-color:var(--ancho);}
        .day-body{padding:2px 15px 16px;border-top:1px solid var(--line);}
        .slot{padding:14px 0;border-bottom:1px solid var(--line);}
        .slot:last-child{border-bottom:none;}
        .slot-k{font-size:9.5px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--ancho);margin-bottom:7px;display:flex;justify-content:space-between;gap:8px;}
        .slot-k span{color:var(--ash);font-weight:400;letter-spacing:.05em;font-family:'JetBrains Mono',monospace;white-space:nowrap;}
        .sel{width:100%;background:var(--bone);border:1px solid var(--line);padding:9px 10px;font-size:13px;font-weight:600;color:var(--iron);cursor:pointer;}
        .row{display:flex;gap:9px;align-items:center;flex-wrap:wrap;}
        .stepper{display:flex;align-items:center;border:1px solid var(--line);background:var(--bone);flex-shrink:0;}
        .stepper button{background:none;border:none;width:30px;height:34px;cursor:pointer;color:var(--ash);font-size:15px;}
        .stepper button:hover{color:var(--ancho);}
        .stepper span{font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:700;min-width:46px;text-align:center;}
        .sublab{font-size:10px;letter-spacing:.1em;text-transform:uppercase;color:var(--ash);font-weight:700;margin:13px 0 6px;}
        .chips{display:flex;gap:6px;flex-wrap:wrap;}
        .chip{background:none;border:1px solid var(--line);border-radius:999px;padding:5px 11px;font-size:11px;font-weight:600;color:var(--ash);cursor:pointer;}
        .chip:hover{border-color:var(--iron);color:var(--iron);}
        .chip[data-on="1"]{background:var(--iron);border-color:var(--iron);color:var(--card);}
        .chip[data-kind="add"][data-on="1"]{background:var(--cumin);border-color:var(--cumin);}
        .chip[data-kind="fam"][data-on="1"]{background:var(--herb);border-color:var(--herb);color:var(--card);}
        .chip-c{font-family:'JetBrains Mono',monospace;font-size:9.5px;opacity:.72;margin-left:5px;}
        .rails{margin-top:14px;padding-top:13px;border-top:1px solid var(--line);display:flex;flex-direction:column;gap:7px;}
        .rail{display:flex;align-items:center;gap:9px;}
        .rail-lab{font-size:9px;letter-spacing:.11em;text-transform:uppercase;color:var(--ash);font-weight:700;width:54px;flex-shrink:0;}
        .rail-track{position:relative;flex:1;height:7px;background:var(--bone);border:1px solid var(--line);overflow:hidden;}
        .rail-fill{position:absolute;inset:0 auto 0 0;background:var(--herb);}
        .rail-warn{background:var(--ancho);}
        .rail-num{font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:700;white-space:nowrap;min-width:70px;text-align:right;}
        .rail-den{color:var(--ash);font-weight:400;}
        .peek{background:none;border:none;color:var(--ancho);font-family:'JetBrains Mono',monospace;font-size:10px;text-transform:uppercase;letter-spacing:.06em;cursor:pointer;padding:0;margin-top:10px;}
        .peek:hover{text-decoration:underline;}
        .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(252px,1fr));gap:13px;margin-top:14px;}
        .card{background:var(--card);border:1px solid var(--line);padding:16px;cursor:pointer;text-align:left;width:100%;display:flex;flex-direction:column;gap:8px;transition:border-color .15s,transform .15s;}
        .card:hover{border-color:var(--iron);transform:translateY(-2px);}
        .card h3{font-size:18px;font-weight:700;font-stretch:105%;line-height:1.15;margin:0;}
        .card-sub{font-size:14px;color:var(--ash);margin:0;flex:1;line-height:1.35;}
        .card-foot{display:flex;justify-content:space-between;gap:8px;font-family:'JetBrains Mono',monospace;font-size:10.5px;color:var(--ash);padding-top:8px;border-top:1px solid var(--line);}
        .card-foot b{color:var(--iron);font-weight:500;}
        .eyebrow{font-size:10px;font-weight:700;letter-spacing:.11em;text-transform:uppercase;color:var(--ash);display:flex;gap:7px;align-items:center;flex-wrap:wrap;}
        .tag-mine{background:var(--cumin);color:var(--card);padding:1px 6px;}
        .simple{background:var(--card);border:1px solid var(--line);padding:13px 15px;margin-bottom:8px;}
        .simple-t{font-weight:700;font-size:15.5px;}
        .simple-m{font-family:'JetBrains Mono',monospace;font-size:10.5px;color:var(--ash);text-transform:uppercase;letter-spacing:.05em;margin-top:3px;}
        .simple-h{font-size:15px;color:var(--ash);margin-top:6px;font-style:italic;}
        .sheet-wrap{position:fixed;inset:0;background:rgba(27,25,19,.55);z-index:50;display:flex;justify-content:center;padding:20px;overflow-y:auto;}
        .sheet{background:var(--card);max-width:620px;width:100%;padding:32px 28px 38px;position:relative;border:1px solid var(--iron);margin:auto 0;}
        .sheet-close{position:absolute;top:13px;right:13px;background:none;border:1px solid var(--line);width:31px;height:31px;cursor:pointer;color:var(--ash);}
        .sheet-title{font-size:clamp(25px,5vw,34px);font-weight:800;font-stretch:115%;line-height:1.02;margin:7px 0 5px;letter-spacing:-.02em;}
        .sheet-sub{color:var(--ash);font-size:16px;margin:0;font-style:italic;}
        .macro-strip{display:flex;margin:20px 0 10px;border-top:1px solid var(--line);border-bottom:1px solid var(--line);flex-wrap:wrap;}
        .macro{flex:1;min-width:62px;padding:10px 0;text-align:center;border-right:1px solid var(--line);}
        .macro:last-child{border-right:none;}
        .macro-n{display:block;font-family:'JetBrains Mono',monospace;font-size:16px;font-weight:700;}
        .macro-carb{color:var(--ancho);}
        .macro-l{display:block;font-size:9px;letter-spacing:.1em;text-transform:uppercase;color:var(--ash);margin-top:2px;}
        .sheet-meta{font-family:'JetBrains Mono',monospace;font-size:11px;color:var(--ash);text-transform:uppercase;letter-spacing:.06em;}
        .dot{margin:0 7px;}
        .sec-h{font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;margin:30px 0 12px;padding-bottom:6px;border-bottom:2px solid var(--iron);}
        .ing-group{margin-bottom:15px;}
        .ing-aisle{font-size:9px;letter-spacing:.13em;text-transform:uppercase;color:var(--ancho);font-weight:700;margin-bottom:5px;}
        .ing-row{display:flex;gap:12px;padding:3px 0;font-size:16px;align-items:baseline;}
        .ing-q{font-family:'JetBrains Mono',monospace;font-size:12px;min-width:72px;flex-shrink:0;}
        .steps{list-style:none;padding:0;margin:0;}
        .steps li{display:flex;gap:13px;margin-bottom:14px;align-items:baseline;}
        .step-n{font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:700;color:var(--ancho);width:16px;flex-shrink:0;}
        .step-t{font-size:16.5px;line-height:1.5;}
        .note{background:var(--bone);border-left:3px solid var(--cumin);padding:14px 16px;margin-top:20px;}
        .note-alt{border-left-color:var(--herb);}
        .note-h{font-family:'Archivo',sans-serif;font-size:10px;font-weight:700;letter-spacing:.13em;text-transform:uppercase;color:var(--cumin);margin-bottom:5px;}
        .note-alt .note-h{color:var(--herb);}
        .note p{margin:0;font-size:15.5px;line-height:1.5;}
        .list-head{display:flex;justify-content:space-between;align-items:baseline;border-bottom:2px solid var(--iron);padding-bottom:7px;margin:26px 0 2px;}
        .list-aisle{font-size:13px;font-weight:800;letter-spacing:.13em;text-transform:uppercase;font-stretch:115%;}
        .list-ct{font-family:'JetBrains Mono',monospace;font-size:10px;color:var(--ash);}
        .item{display:flex;gap:12px;align-items:baseline;padding:9px 2px;border-bottom:1px solid var(--line);cursor:pointer;}
        .item:hover{background:var(--card);}
        .box{width:15px;height:15px;border:1.5px solid var(--iron);flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:10px;color:var(--card);position:relative;top:2px;}
        .box[data-on="1"]{background:var(--ancho);border-color:var(--ancho);}
        .item-q{font-family:'JetBrains Mono',monospace;font-size:12px;min-width:70px;flex-shrink:0;}
        .item-n{flex:1;font-size:16px;}
        .item-prep{color:var(--ash);font-style:italic;font-size:14px;}
        .sharebox{display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;background:var(--card);border:1px solid var(--iron);padding:14px 16px;margin-bottom:16px;}
        .share-lab{font-family:'Archivo',sans-serif;font-size:11px;font-weight:800;letter-spacing:.13em;text-transform:uppercase;}
        .share-sub{font-size:14.5px;color:var(--ash);font-style:italic;margin-top:4px;max-width:44ch;line-height:1.4;}
        .batch{background:var(--card);border:1px solid var(--line);margin-bottom:10px;}
        .batch[data-short="1"]{border-color:var(--ancho);border-width:2px;}
        .batch-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;padding:14px 16px 12px;flex-wrap:wrap;border-bottom:1px solid var(--line);}
        .batch-day{font-family:'Archivo',sans-serif;font-size:11px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:var(--ancho);margin-right:9px;}
        .batch-name{font-family:'Archivo',sans-serif;font-size:17px;font-weight:700;font-stretch:105%;}
        .batch-time{font-family:'JetBrains Mono',monospace;font-size:10px;color:var(--ash);text-transform:uppercase;letter-spacing:.05em;margin-top:4px;}
        .batch-body{display:flex;flex-wrap:wrap;}
        .batch-col{flex:1;min-width:200px;padding:13px 16px 15px;}
        .batch-col:first-child{border-right:1px solid var(--line);}
        .batch-lab{font-family:'Archivo',sans-serif;font-size:9px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--ash);margin-bottom:8px;}
        .use{display:flex;justify-content:space-between;gap:10px;padding:4px 0;font-size:15.5px;}
        .use-when{color:var(--iron);}
        .use-q{font-family:'JetBrains Mono',monospace;font-size:12.5px;font-weight:500;}
        .use-tot{border-top:1px solid var(--line);margin-top:6px;padding-top:7px;font-weight:600;}
        .use-tot .use-when{font-family:'Archivo',sans-serif;font-size:11px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;}
        .use-tot .use-q{color:var(--herb);font-weight:700;}
        .scalebar{height:7px;background:var(--bone);border:1px solid var(--line);margin:11px 0 9px;position:relative;overflow:hidden;}
        .scale-mine{position:absolute;inset:0 auto 0 0;background:var(--herb);}
        .batch[data-short="1"] .scale-mine{background:var(--ancho);}
        .batch-note{font-size:14.5px;color:var(--ash);font-style:italic;line-height:1.4;}
        .batch[data-short="1"] .batch-note{color:var(--ancho);font-style:normal;font-weight:600;}
        .footnote{font-size:14.5px;color:var(--ash);font-style:italic;padding:16px 0 40px;line-height:1.5;}
        .item[data-on="1"] .item-n,.item[data-on="1"] .item-q{color:var(--ash);text-decoration:line-through;}
        .warn{font-size:13px;color:var(--ancho);padding:9px 0;}
        button:focus-visible,select:focus-visible{outline:2px solid var(--ancho);outline-offset:2px;}
        @media (prefers-reduced-motion:reduce){*{transition:none!important;}}
        @media (max-width:560px){.sheet{padding:26px 18px 32px;}.mast-note{display:none;}.rail-lab{width:44px;}}
      
        .day-fb{font-family:'JetBrains Mono',monospace;font-size:10.5px;color:var(--ash);text-transform:uppercase;letter-spacing:.05em;margin-top:5px;}
        .slot-t{color:var(--ancho);font-family:'Archivo',sans-serif;font-weight:700;letter-spacing:.14em;}
        .lc{font-weight:400;text-transform:none;letter-spacing:0;font-style:italic;}
        .acceptbar{display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;background:var(--card);border:2px solid var(--ancho);padding:15px 16px;margin-bottom:16px;}
        .acceptbar[data-live="1"]{border-color:var(--herb);border-width:1px;}
        .acceptctl{display:flex;gap:9px;align-items:center;flex-wrap:wrap;}
        .datein{font-family:'JetBrains Mono',monospace;font-size:12px;background:var(--bone);border:1px solid var(--line);padding:9px 10px;color:var(--iron);}
        .btn-accept{background:var(--ancho);color:var(--card);border:1px solid var(--ancho);padding:10px 18px;font-family:'Archivo',sans-serif;font-size:11px;font-weight:700;letter-spacing:.11em;text-transform:uppercase;cursor:pointer;}
        .btn-accept:hover{background:var(--iron);border-color:var(--iron);}
        .daydate{display:block;font-family:'JetBrains Mono',monospace;font-size:9px;font-weight:400;letter-spacing:.03em;color:var(--ash);margin-top:3px;text-transform:none;}
        .dpk-d{display:block;font-family:'JetBrains Mono',monospace;font-size:8.5px;font-weight:400;letter-spacing:0;margin-top:3px;opacity:.75;text-transform:none;}
        .dpk[data-today="1"]{box-shadow:inset 0 -3px 0 var(--ancho);}
        .dayhead{display:flex;align-items:baseline;gap:10px;margin-bottom:14px;flex-wrap:wrap;}
        .dayhead-t{font-family:'Archivo',sans-serif;font-size:20px;font-weight:800;font-stretch:112%;letter-spacing:-.015em;}
        .todaytag{background:var(--ancho);color:var(--card);font-family:'Archivo',sans-serif;font-size:9px;font-weight:700;letter-spacing:.13em;text-transform:uppercase;padding:2px 7px;}
        .actualnote{background:var(--bone);border-left:3px solid var(--cumin);padding:10px 14px;font-size:14.5px;color:var(--ash);font-style:italic;margin-bottom:14px;}
        .stat{align-self:center;background:none;border:1px solid var(--line);padding:6px 10px;font-family:'Archivo',sans-serif;font-size:10px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--ash);cursor:pointer;white-space:nowrap;flex-shrink:0;}
        .stat:hover{border-color:var(--iron);color:var(--iron);}
        .stat[data-s="ate"]{background:var(--herb);border-color:var(--herb);color:var(--card);}
        .stat[data-s="partial"]{background:var(--cumin);border-color:var(--cumin);color:var(--card);}
        .stat[data-s="skipped"]{background:var(--ancho);border-color:var(--ancho);color:var(--card);}
        .cookstat{margin-left:10px;}
        .dayflag{margin-left:auto;}
        .weighbox{display:flex;justify-content:space-between;align-items:flex-start;gap:14px;flex-wrap:wrap;background:var(--card);border:1px solid var(--line);padding:14px 16px;margin-bottom:16px;}
        .weigh-l{flex:1;min-width:230px;}
        .wnum{width:90px;}
        .wbtn{margin-top:10px;font-size:10px;padding:8px 13px;background:var(--herb);border-color:var(--herb);}
        .wbtn:hover{background:var(--iron);border-color:var(--iron);}
        .dayacts{display:flex;gap:16px;flex-wrap:wrap;}
        .mast-right{display:flex;align-items:center;gap:14px;flex-wrap:wrap;justify-content:flex-end;}
        .libbtn{background:none;border:1px solid var(--iron);padding:9px 15px;font-family:'Archivo',sans-serif;font-size:11px;font-weight:700;letter-spacing:.11em;text-transform:uppercase;color:var(--iron);cursor:pointer;display:flex;align-items:center;gap:7px;white-space:nowrap;}
        .libbtn:hover{background:var(--iron);color:var(--card);}
        .libct{font-family:'JetBrains Mono',monospace;font-size:10px;font-weight:500;opacity:.7;}
        .libmodal{max-width:900px;}
        .libmodal .grid{margin-top:16px;}
        .libmodal .list-head{margin-top:30px;}
        .sheet-wrap{z-index:60;}
        .verify-head{border-bottom-color:var(--cumin);}
        .verify-head .list-aisle{color:var(--cumin);}
        .onhand-head{cursor:pointer;border-bottom-width:1px;border-bottom-color:var(--line);}
        .onhand-head .list-aisle{color:var(--ash);font-size:11px;}
        .verify-note{font-size:14.5px;color:var(--ash);font-style:italic;padding:9px 0 4px;line-height:1.45;}
        .item[data-muted="1"]{cursor:default;color:var(--ash);padding-left:2px;}
        .item[data-muted="1"]:hover{background:none;}
        .item[data-muted="1"] .item-n,.item[data-muted="1"] .item-q{color:var(--ash);}
        .audit-acts{display:flex;gap:16px;align-items:baseline;flex-wrap:wrap;padding:16px 0 4px;border-bottom:1px solid var(--line);}
        .audit-ct{margin-left:auto;font-family:'JetBrains Mono',monospace;font-size:10.5px;color:var(--ash);text-transform:uppercase;letter-spacing:.06em;}
        .audit-use{font-family:'JetBrains Mono',monospace;font-size:11px;color:var(--ash);flex-shrink:0;}
        .audit-use[data-heavy="1"]{color:var(--cumin);font-weight:700;}
        .nocook{color:var(--ash);font-style:italic;}
        .nocookbox{background:var(--bone);border-left:3px solid var(--ash);padding:12px 15px;font-size:15px;color:var(--ash);font-style:italic;line-height:1.45;margin-top:4px;}
        .nocookbox.big{margin:0 0 40px;padding:18px 20px;font-size:15.5px;}
        .stalebar{display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;background:var(--card);border:2px solid var(--ancho);padding:14px 16px;margin-bottom:16px;}
        .travelbar{display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;background:var(--card);border:1px solid var(--cumin);border-left-width:3px;padding:14px 16px;margin-bottom:16px;}
        .pill-away{background:var(--ash);border-color:var(--ash);color:var(--card);}
        .meal[data-away="1"]{opacity:.5;background:var(--bone);}
        .meal[data-away="1"] .meal-name{text-decoration:line-through;}
        .awaybtn{align-self:center;}
        .stalewarn{color:var(--ancho);text-transform:none;letter-spacing:0;font-family:'Newsreader',serif;font-size:13.5px;font-style:italic;display:block;margin-top:4px;}
        .tripcount{background:var(--bone);border-left:3px solid var(--cumin);padding:12px 15px;font-size:15.5px;margin:20px 0 4px;line-height:1.45;}
        .famtoggle{display:flex;gap:11px;align-items:flex-start;padding:16px 0 4px;cursor:pointer;}
        .famtoggle input{margin-top:4px;width:16px;height:16px;flex-shrink:0;accent-color:var(--ancho);}
        .famtoggle b{font-family:'Archivo',sans-serif;font-size:14.5px;font-weight:700;display:block;}
        .famtoggle em{color:var(--ash);font-size:14.5px;display:block;margin-top:3px;line-height:1.4;}
        .tripbtn{width:100%;margin-top:18px;padding:13px;}
        .tripclear{display:block;margin:14px auto 0;}
        .rotation{background:var(--card);border:1px solid var(--line);padding:13px 16px;margin-bottom:16px;}
        .rot-head{display:flex;justify-content:space-between;align-items:baseline;gap:10px;}
        .rotstrip{display:flex;gap:4px;flex-wrap:wrap;margin-top:11px;}
        .rotdot{width:13px;height:13px;border:1px solid var(--line);background:var(--ash);cursor:default;}
        .rotdot[data-recent="1"]{background:var(--ancho);border-color:var(--ancho);}
        .rotdot[data-fresh="1"]{background:none;border-color:var(--herb);}
        .daypick{display:flex;gap:0;border:1px solid var(--line);margin-bottom:18px;overflow:hidden;}
        .dpk{flex:1;background:var(--card);border:none;border-right:1px solid var(--line);padding:11px 4px;font-family:'Archivo',sans-serif;font-size:11px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--ash);cursor:pointer;}
        .dpk:last-child{border-right:none;}
        .dpk:hover{color:var(--iron);}
        .dpk[data-on="1"]{background:var(--iron);color:var(--card);}
        .railtop{margin-top:0;padding-top:0;border-top:none;margin-bottom:6px;}
        .meal{display:flex;gap:14px;align-items:flex-start;background:var(--card);border:1px solid var(--line);padding:14px 16px;margin-bottom:8px;}
        .meal-time{font-family:'JetBrains Mono',monospace;font-size:12px;font-weight:700;color:var(--ancho);width:44px;flex-shrink:0;padding-top:2px;}
        .meal-body{flex:1;min-width:0;}
        .meal-name{font-family:'Archivo',sans-serif;font-size:16.5px;font-weight:700;font-stretch:105%;line-height:1.2;}
        .meal-detail{font-size:15px;color:var(--ash);margin-top:4px;line-height:1.4;}
        .famnote{color:var(--herb);font-style:italic;}
        .meal-mac{font-family:'JetBrains Mono',monospace;font-size:11px;text-align:right;flex-shrink:0;line-height:1.6;}
        .meal-mac b{font-size:15px;color:var(--herb);}
        .meal-mac span{color:var(--ash);font-size:10px;}
        .cookplan{background:var(--bone);border-left:3px solid var(--herb);padding:12px 15px;font-size:15.5px;margin:12px 0 14px;line-height:1.5;}
        .cookplan b{font-family:'JetBrains Mono',monospace;font-size:13px;}
        .cookcard{background:var(--card);border:1px solid var(--iron);margin-bottom:14px;}
        .cook-head{display:flex;justify-content:space-between;align-items:flex-start;gap:14px;padding:18px 20px 15px;border-bottom:1px solid var(--line);flex-wrap:wrap;}
        .cook-title{font-family:'Archivo',sans-serif;font-size:23px;font-weight:800;font-stretch:112%;letter-spacing:-.015em;margin:6px 0 5px;line-height:1.05;}
        .cook-meta{font-family:'JetBrains Mono',monospace;font-size:10.5px;color:var(--ash);text-transform:uppercase;letter-spacing:.06em;}
        .scaled{color:var(--ancho);font-weight:700;}
        .cook-sv{text-align:center;font-family:'JetBrains Mono',monospace;font-size:9px;text-transform:uppercase;letter-spacing:.1em;color:var(--ash);flex-shrink:0;}
        .cook-sv span{display:block;font-size:26px;font-weight:700;color:var(--iron);letter-spacing:-.02em;}
        .cook-cols{display:flex;flex-wrap:wrap;}
        .cook-ing{flex:1;min-width:230px;padding:16px 20px 20px;border-right:1px solid var(--line);background:var(--bone);}
        .cook-steps{flex:1.5;min-width:280px;padding:16px 20px 22px;}
        @media (max-width:640px){.cook-ing{border-right:none;border-bottom:1px solid var(--line);}}
`;

function Sheet({ r, onClose }) {
  return (
    <div className="sheet-wrap" style={{ zIndex: 70 }} onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <button className="sheet-close" onClick={onClose} aria-label="Close">✕</button>
        <div className="eyebrow">{r.cuisine}{r.mine && <span className="tag-mine">yours</span>}</div>
        <h2 className="sheet-title">{r.name}</h2>
        <p className="sheet-sub">{r.sub}</p>
        <div className="macro-strip">
          <div className="macro"><span className="macro-n">{r.m.p}g</span><span className="macro-l">protein</span></div>
          <div className="macro"><span className="macro-n macro-carb">{r.m.c}g</span><span className="macro-l">net carbs</span></div>
          <div className="macro"><span className="macro-n">{r.m.f}g</span><span className="macro-l">fat</span></div>
          <div className="macro"><span className="macro-n">{r.m.cal}</span><span className="macro-l">cal</span></div>
          <div className="macro"><span className="macro-n">{r.servings}</span><span className="macro-l">servings</span></div>
        </div>
        <div className="sheet-meta">{r.time}<span className="dot">·</span>{r.active}</div>
        <h3 className="sec-h">Ingredients</h3>
        {AISLES.filter((a) => r.ing.some((i) => i.a === a)).map((aisle) => (
          <div className="ing-group" key={aisle}>
            <div className="ing-aisle">{aisle}</div>
            {r.ing.filter((i) => i.a === aisle).map((i, x) => (
              <div className="ing-row" key={x}><span className="ing-q">{fmt(i.q)} {i.u}</span><span>{i.n}</span></div>
            ))}
          </div>
        ))}
        <h3 className="sec-h">Method</h3>
        <ol className="steps">{r.steps.map((s, i) => (
          <li key={i}><span className="step-n">{i + 1}</span><span className="step-t">{s}</span></li>
        ))}</ol>
        <div className="note"><div className="note-h">Worth knowing</div><p>{r.notes}</p></div>
        <div className="note note-alt"><div className="note-h">Next day</div><p>{r.leftover}</p></div>
      </div>
    </div>
  );
}

function Row({ i, on, onClick, muted }) {
  const [q, u, nm] = pretty(i.q, i.unit, i.dim, i.name);
  return (
    <div className="item" data-on={on ? 1 : 0} data-muted={muted ? 1 : 0} onClick={onClick}>
      {!muted && <span className="box" data-on={on ? 1 : 0}>✓</span>}
      <span className="item-q">{fmt(q)} {u}</span>
      <span className="item-n">{nm}{i.preps.size > 0 && <span className="item-prep"> — {[...i.preps].join(", ")}</span>}</span>
    </div>
  );
}

function Rail({ val, max, label, ceiling }) {
  const pct = Math.min(100, (val / max) * 100);
  const bad = ceiling ? val > max : val < max * 0.9;
  return (
    <div className="rail">
      <div className="rail-lab">{label}</div>
      <div className="rail-track">
        <div className={bad ? "rail-fill rail-warn" : "rail-fill"} style={{ width: `${pct}%` }} />
      </div>
      <div className="rail-num">{Math.round(val)}<span className="rail-den">/{max}</span></div>
    </div>
  );
}

/* Recipe rendered at the quantity actually being cooked that day. */
function ScaledRecipe({ r, sv }) {
  const k = sv / r.servings;
  return (
    <div className="cookcard">
      <div className="cook-head">
        <div>
          <div className="eyebrow">{r.cuisine}{r.mine && <span className="tag-mine">yours</span>}</div>
          <h3 className="cook-title">{r.name}</h3>
          <div className="cook-meta">
            {r.time} · {r.active}
            {k !== 1 && <span className="scaled"> · scaled {k > 1 ? `${fmt(k)}×` : `to ${fmt(k * 100)}%`}</span>}
          </div>
        </div>
        <div className="cook-sv"><span>{fmt(sv)}</span>servings</div>
      </div>

      <div className="cook-cols">
        <div className="cook-ing">
          <div className="batch-lab">Ingredients</div>
          {AISLES.filter((a) => r.ing.some((i) => i.a === a)).map((aisle) => (
            <div className="ing-group" key={aisle}>
              <div className="ing-aisle">{aisle}</div>
              {r.ing.filter((i) => i.a === aisle).map((i, x) => {
                const nz = normalize({ ...i, q: i.q * k });
                const [q, u, nm] = pretty(nz.qty, nz.unit, nz.dim, nz.name);
                return <div className="ing-row" key={x}><span className="ing-q">{fmt(q)} {u}</span><span>{nm}</span></div>;
              })}
            </div>
          ))}
        </div>
        <div className="cook-steps">
          <div className="batch-lab">Method</div>
          <ol className="steps">
            {r.steps.map((s, i) => (
              <li key={i}><span className="step-n">{i + 1}</span><span className="step-t">{s}</span></li>
            ))}
          </ol>
          <div className="note"><div className="note-h">Worth knowing</div><p>{r.notes}</p></div>
          <div className="note note-alt"><div className="note-h">Next day</div><p>{r.leftover}</p></div>
        </div>
      </div>
    </div>
  );
}

export default function KetoKitchen() {
  const [view, setView] = useState("plan");
  const [seed, setSeed] = useState(7);
  const [week, setWeek] = useState(() => generateWeek(7));
  const [share, setShare] = useState(0.6);
  const [openDay, setOpenDay] = useState("Sun");
  const [dayTab, setDayTab] = useState("Sun");
  const [sheet, setSheet] = useState(null);
  const [showLib, setShowLib] = useState(false);
  const [showPantry, setShowPantry] = useState(false);
  const [showOnHand, setShowOnHand] = useState(false);
  const [pantry, setPantry] = useState(defaultPantry);
  const [away, setAway] = useState({});
  const [famCooks, setFamCooks] = useState(true);
  const [showTravel, setShowTravel] = useState(false);
  const [trip, setTrip] = useState({ fromDay: 2, fromSlot: "dinner", toDay: 4, toSlot: "dinner" });
  const [builtFor, setBuiltFor] = useState(signature({}, true));
  const [checked, setChecked] = useState({});
  const [history, setHistory] = useState([]);
  const [weekStart, setWeekStart] = useState(null);   // null = draft, not yet committed
  const [startPick, setStartPick] = useState(comingSunday());
  const [log, setLog] = useState({});                  // { "YYYY-MM-DD": {day:"on"|"off", cooked:bool} }
  const [weights, setWeights] = useState({});          // { "YYYY-MM-DD": lbs }
  const [wIn, setWIn] = useState("");
  const [calTarget, setCalTarget] = useState(CAL_TARGET);
  const [loaded, setLoaded] = useState(false);
  const [note, setNote] = useState("");

  /* The full persisted blob. One source of truth so autosave and the export
     backup can never drift apart — whatever is saved is exactly what exports. */
  const snapshot = () => ({ week, checked, share, seed, history, weekStart, log, weights, calTarget, pantry, away, famCooks, builtFor });

  /* Load a blob into state. Shared by first-run restore and JSON import, so a
     restored backup lands identically to whatever storage would have loaded. */
  const applyState = (d) => {
    if (d.week) setWeek(d.week);
    if (d.share) setShare(d.share);
    if (d.seed) setSeed(d.seed);
    setHistory(d.history || []);
    setWeekStart(d.weekStart || null);
    setLog(d.log || {});
    setWeights(d.weights || {});
    if (d.calTarget) setCalTarget(d.calTarget);
    if (d.pantry) setPantry({ ...defaultPantry(), ...d.pantry });
    setAway(d.away || {});
    if (d.famCooks !== undefined) setFamCooks(d.famCooks);
    if (d.builtFor) setBuiltFor(d.builtFor);
    setChecked(d.checked || {});
  };

  useEffect(() => {
    (async () => {
      try {
        const r = await window.storage.get("keto:v3");
        if (r && r.value) applyState(JSON.parse(r.value));
      } catch (e) { /* first run */ }
      setLoaded(true);
    })();
  }, []);

  useEffect(() => {
    if (!loaded) return;
    (async () => {
      try { await window.storage.set("keto:v3", JSON.stringify(snapshot())); }
      catch (e) { setNote("Couldn't save. Changes hold until you close the tab."); }
    })();
  }, [week, checked, share, seed, history, weekStart, log, weights, calTarget, pantry, away, famCooks, builtFor, loaded]);

  const regenerate = () => {
    const archived = [...history, { ts: Date.now(), ids: week.map((d) => d.dinner.id).filter(Boolean) }].slice(-12);
    const seen = {};
    archived.forEach((h, i) => {
      const ago = archived.length - i;
      h.ids.forEach((id) => { if (seen[id] === undefined || ago < seen[id]) seen[id] = ago; });
    });
    const s = Math.floor(Math.random() * 1e6);
    setHistory(archived);
    setSeed(s);
    setWeek(generateWeek(s, seen, calTarget, away, famCooks));
    setBuiltFor(signature(away, famCooks));
    setChecked({});
  };

  /* weeksAgo per dish, 1 = last week. Drives the generator away from repeats. */
  const lastSeen = useMemo(() => {
    const m = {};
    history.forEach((h, i) => {
      const ago = history.length - i;
      h.ids.forEach((id) => { if (m[id] === undefined || ago < m[id]) m[id] = ago; });
    });
    return m;
  }, [history]);

  const clearHistory = () => setHistory([]);
  const planStale = builtFor !== signature(away, famCooks);

  /* ---- data safety: export the live plan to a file, restore it from one ----
     The one thing that must survive before anything else touches this app. */
  const exportData = () => {
    const filename = `keto-kitchen-${todayISO()}.json`;
    const payload = { app: "keto-kitchen", schema: 3, exportedAt: new Date().toISOString(), data: snapshot() };
    const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(url);
    setNote(`Exported ${filename}. Keep it somewhere safe.`);
  };

  const importData = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "application/json,.json";
    input.onchange = () => {
      const file = input.files && input.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        let parsed;
        try { parsed = JSON.parse(reader.result); }
        catch (e) { setNote("Couldn't read that file — it isn't valid JSON."); return; }
        const d = parsed && parsed.data ? parsed.data : parsed;   // accept the wrapped export or a bare blob
        if (!d || typeof d !== "object" || !Array.isArray(d.week)) {
          setNote("That file doesn't look like a Keto Kitchen backup.");
          return;
        }
        if (!window.confirm("Replace your current plan, pantry, weigh-ins and history with this backup? This overwrites the week you have now.")) return;
        applyState(d);
        setNote("Backup restored.");
      };
      reader.readAsText(file);
    };
    input.click();
  };

  /* ---- accepting a plan: the draft gets real dates and starts being tracked ---- */
  const dateOf = (i) => (weekStart ? addDays(weekStart, i) : null);
  const acceptPlan = () => { setWeekStart(startPick); setLog({}); setDayTab(
    week.find((_, i) => addDays(startPick, i) === todayISO())?.day || "Sun"); };
  const startNewWeek = () => {
    const archived = [...history, { ts: Date.now(), start: weekStart, ids: week.map((d) => d.dinner.id).filter(Boolean) }].slice(-12);
    const seen = {};
    archived.forEach((h, i) => { const ago = archived.length - i;
      h.ids.forEach((id) => { if (seen[id] === undefined || ago < seen[id]) seen[id] = ago; }); });
    const sd = Math.floor(Math.random() * 1e6);
    setHistory(archived); setSeed(sd); setWeek(generateWeek(sd, seen, calTarget, {}, famCooks));
    setBuiltFor(signature({}, famCooks));
    setWeekStart(null); setLog({}); setChecked({}); setAway({}); setStartPick(comingSunday()); setView("plan");
  };
  const logOf = (i) => (dateOf(i) ? log[dateOf(i)] || {} : {});
  /* one tap per day, optional. On plan / off plan — nothing finer. */
  const markDay = (i) => {
    const t = dateOf(i); if (!t) return;
    setLog((L) => {
      const cur = (L[t] || {}).day;
      const nx = cur === undefined ? "on" : cur === "on" ? "off" : undefined;
      const e = { ...(L[t] || {}) };
      if (nx) e.day = nx; else delete e.day;
      return { ...L, [t]: e };
    });
  };
  const rerollDay = (i) => setWeek((w) => w.map((d, x) => (x === i ? regenerateDay(w, i, Math.floor(Math.random() * 1e6), calTarget) : d)));
  const toggleCooked = (i) => {
    const t = dateOf(i); if (!t) return;
    setLog((L) => ({ ...L, [t]: { ...(L[t] || {}), cooked: !(L[t] || {}).cooked } }));
  };

  /* adherence: only meals actually marked count toward the score */
  const adherence = useMemo(() => {
    if (!weekStart) return null;
    let on = 0, marked = 0;
    week.forEach((_, i) => {
      const v = (log[addDays(weekStart, i)] || {}).day;
      if (!v) return;
      marked++; if (v === "on") on++;
    });
    return { marked, on };
  }, [week, log, weekStart]);

  /* The loop that actually matters: weekly weight -> calorie target. */
  const trend = useMemo(() => {
    const rows = Object.entries(weights).sort((a, b) => a[0].localeCompare(b[0]));
    if (rows.length < 3) return { rows, need: 3 - rows.length };
    const span = (parseISO(rows[rows.length - 1][0]) - parseISO(rows[0][0])) / 604800000;
    if (span <= 0) return { rows, need: 0 };
    const rate = (rows[0][1] - rows[rows.length - 1][1]) / span;   // lb per week
    let advice = null;
    if (rate > 2.5) advice = { dir: +250, why: `Losing ${rate.toFixed(1)} lb/wk — faster than you want. That pace costs muscle.` };
    else if (rate < 1) advice = { dir: -200, why: `Losing ${rate.toFixed(1)} lb/wk — the estimate was probably high.` };
    else advice = { dir: 0, why: `Losing ${rate.toFixed(1)} lb/wk. That's the range you want — leave it alone.` };
    return { rows, rate, advice, need: 0 };
  }, [weights]);

  const logWeight = () => {
    const v = parseFloat(wIn);
    if (!v || v < 50 || v > 700) return;
    setWeights((w) => ({ ...w, [todayISO()]: v }));
    setWIn("");
  };

  const upd = (day, fn) => setWeek((w) => w.map((d) => (d.day === day ? fn(d) : d)));
  const setDinner = (day, id) => upd(day, (d) => ({
    ...d, dinner: { id, p: d.dinner.p || 1.5,
      sides: (SIDE_MAP[rec(id).cuisine] || []).slice(0, 1),
      addons: (ADDON_MAP[rec(id).cuisine] || []).slice(0, 1),
      family: FAMILY_MAP[rec(id).cuisine] || [] },
  }));
  const toggle = (day, key, id) => upd(day, (d) => {
    const cur = d.dinner[key] || [];
    return { ...d, dinner: { ...d.dinner, [key]: cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id] } };
  });
  const setP = (day, delta) => upd(day, (d) => ({ ...d, dinner: { ...d.dinner, p: Math.max(0.5, Math.round(((d.dinner.p || 1) + delta) * 4) / 4) } }));
  const setPfb = (day, delta) => upd(day, (d) => ({ ...d, pfb: Math.max(0.5, Math.round(((d.pfb || 1) + delta) * 4) / 4) }));
  const setSv = (day, delta, cur) => upd(day, (d) => ({ ...d, dinner: { ...d.dinner, svLock: Math.max(1, (d.dinner.svLock ?? cur) + delta) } }));
  const clearSv = (day) => upd(day, (d) => { const n = { ...d.dinner }; delete n.svLock; return { ...d, dinner: n }; });

  /* servings HE pulls from each batch */
  const mineByDay = useMemo(() => {
    const m = week.map((d, i) => (!d.dinner.id || away[mealKey(i, "dinner")] ? 0 : d.dinner.p || 1));
    week.forEach((d, i) => {
      if (d.fb.k !== "left" || away[mealKey(i, "fb")]) return;
      for (let j = i - 1; j >= 0; j--) if (week[j].dinner.id && week[j].dinner.id === d.fb.id) { m[j] += d.pfb || 1; break; }
    });
    return m;
  }, [week, away]);

  /* a dinner is skipped entirely only if he's away AND the family isn't cooking it */
  const cooksOn = (i) => !(away[mealKey(i, "dinner")] && !famCooks);
  const isAway = (i, slot) => !!away[mealKey(i, slot)];
  const daysAway = week.filter((_, i) => mealsAway(away, i) > 0).length;
  const totalAway = Object.keys(away).length;

  const applyTrip = () => {
    const a = awaySet(trip.fromDay, trip.fromSlot, trip.toDay, trip.toSlot);
    const sd = Math.floor(Math.random() * 1e6);
    setAway(a); setSeed(sd);
    setWeek(generateWeek(sd, lastSeen, calTarget, a, famCooks));
    setBuiltFor(signature(a, famCooks));
    setShowTravel(false); setView("plan");
  };
  const rebuildForTravel = () => {
    const sd = Math.floor(Math.random() * 1e6);
    setSeed(sd);
    setWeek(generateWeek(sd, lastSeen, calTarget, away, famCooks));
    setBuiltFor(signature(away, famCooks));
  };
  const toggleAway = (i, slot) => setAway((a) => {
    const k = mealKey(i, slot), n = { ...a };
    if (n[k]) delete n[k]; else n[k] = true;
    return n;
  });

  const svOf = (i) => {
    if (!week[i].dinner.id) return 0;                 // no meal scheduled at all
    if (week[i].dinner.svLock !== undefined) return week[i].dinner.svLock;
    if (!cooksOn(i)) return 0;                        // nobody's eating it
    if (mineByDay[i] === 0) return 2;                 // family only
    return Math.max(1, Math.ceil(mineByDay[i] / share));
  };

  const usesByDay = useMemo(() => {
    const u = week.map((d) => [{ day: d.day, slot: "dinner", q: d.dinner.p || 1 }]);
    week.forEach((d, i) => {
      if (d.fb.k !== "left") return;
      for (let j = i - 1; j >= 0; j--) if (week[j].dinner.id && week[j].dinner.id === d.fb.id) { u[j].push({ day: d.day, slot: "11am", q: d.pfb || 1 }); break; }
    });
    return u;
  }, [week]);

  /* Which fast-breaks now point at food that's too old, or at a dinner nobody cooked. */
  const staleWarnings = useMemo(() => {
    const w = {};
    week.forEach((d, i) => {
      if (d.fb.k !== "left" || isAway(i, "fb")) return;
      let src = -1;
      for (let j = i - 1; j >= 0; j--) if (week[j].dinner.id && week[j].dinner.id === d.fb.id) { src = j; break; }
      if (src < 0) return;
      if (svOf(src) === 0) w[i] = `Nobody cooks ${rec(d.fb.id).name} on ${week[src].day} — pick something else.`;
      else if (i - src > 3) w[i] = `Those leftovers would be ${i - src} days old by ${d.day}. Cook fresh or use a standalone.`;
    });
    return w;
  }, [week, away, famCooks]);

  const priorFor = (i) => week.slice(0, i).map((d) => d.dinner.id).filter(Boolean)
    .filter((id) => rec(id) && !rec(id).noLeftover).filter((v, x, a) => a.indexOf(v) === x);

  const shopping = useMemo(() => {
    const map = {};
    const push = (i, mult = 1) => {
      const nz = normalize(i);
      const k = `${nz.aisle}|${nz.name}|${nz.dim === "count" ? nz.unit : nz.dim}`;
      if (!map[k]) map[k] = { aisle: nz.aisle, name: nz.name, unit: nz.unit, dim: nz.dim, q: 0, preps: new Set(), key: k };
      map[k].q += nz.qty * mult;
      if (nz.prep) map[k].preps.add(nz.prep);
    };
    week.forEach((d, di) => {
      const sv = svOf(di);
      if (sv > 0 && d.dinner.id) {
        const r = rec(d.dinner.id);
        if (r) r.ing.forEach((i) => push(i, sv / r.servings));
        /* sides and add-ons are his plate — skip them when he's not at the table */
        if (!isAway(di, "dinner")) {
          d.dinner.sides.forEach((x) => side(x) && side(x).ing.forEach((i) => push(i)));
          d.dinner.addons.forEach((x) => addon(x) && addon(x).ing.forEach((i) => push(i)));
        }
        const famSv = Math.max(0, sv - mineByDay[di]);
        (d.dinner.family || []).forEach((f) => fam(f) && fam(f).ing.forEach((i) => push(i, famSv)));
      }
      if (!isAway(di, "snack") && snk(d.snack)) snk(d.snack).ing.forEach((i) => push(i));
      /* standalone fast-breaks scale with the plate multiplier, same as dinners */
      if (!isAway(di, "fb") && d.fb.k === "fb" && fbrk(d.fb.id))
        fbrk(d.fb.id).ing.forEach((i) => push(i, d.pfb || 1));
    });
    const out = {}, verify = [], onhand = [];
    Object.values(map).forEach((v) => {
      if (pantry[v.name]) {
        (needsCheck(v) ? verify : onhand).push(v);
      } else {
        (out[v.aisle] = out[v.aisle] || []).push(v);
      }
    });
    AISLES.forEach((a) => out[a] && out[a].sort((x, y) => x.name.localeCompare(y.name)));
    [verify, onhand].forEach((l) => l.sort((x, y) => x.name.localeCompare(y.name)));
    return { out, verify, onhand };
  }, [week, share, mineByDay, pantry, away, famCooks]);

  const aisleItems = shopping.out;

  /* what this week actually uses, for the audit screen */
  const usage = useMemo(() => {
    const u = {};
    [...Object.values(shopping.out).flat(), ...shopping.verify, ...shopping.onhand]
      .forEach((i) => { u[i.name] = i; });
    return u;
  }, [shopping]);

  const buyList = [...Object.values(aisleItems).flat(), ...shopping.verify];
  const totalItems = buyList.length;
  const doneItems = buyList.filter((i) => checked[i.key]).length;
  const homeDays = week.filter((_, i) => mealsAway(away, i) < 3);
  const avg = (f) => (homeDays.length ? homeDays.reduce((s, d) => s + f(dayMacros(d, away, week.indexOf(d))), 0) / homeDays.length : 0);

  const dIdx = week.findIndex((d) => d.day === dayTab);
  const D = week[dIdx];

  const fbLabel = (d) => d.fb.k === "left" ? `${rec(d.fb.id).name} — leftovers`
    : d.fb.k === "rec" ? rec(d.fb.id).name : fbrk(d.fb.id).n;

  return (
    <div className="app">
      <style>{CSS}</style>

      <header className="mast">
        <div className="mast-top">
          <h1>Keto<em>·</em>Kitchen</h1>
          <div className="mast-right">
            <div className="mast-note">{CARB_CEILING}g ceiling · {PROTEIN_TARGET}g floor · {calTarget} cal</div>
            <button className="libbtn" onClick={exportData} title="Download all your data as a JSON backup">Export</button>
            <button className="libbtn" onClick={importData} title="Restore your data from a JSON backup">Import</button>
            <button className="libbtn" onClick={() => setShowLib(true)}>
              Library<span className="libct">{RECIPES.length + SIDES.length + ADDONS.length + SNACKS.length + FASTBREAKS.length}</span>
            </button>
          </div>
        </div>
        <nav className="tabs">
          <button className="tab" data-on={view === "plan" ? 1 : 0} onClick={() => setView("plan")}>Plan</button>
          <button className="tab" data-on={view === "day" ? 1 : 0} onClick={() => setView("day")}>My day</button>
          <button className="tab" data-on={view === "list" ? 1 : 0} onClick={() => setView("list")}>Shopping<span className="tab-ct">{totalItems}</span></button>
        </nav>
      </header>

      <main className="wrap">
        {note && <div className="warn">{note}</div>}

        {/* ---------------- PLAN ---------------- */}
        {view === "plan" && (
          <>
            <div className="summary">
              <span>avg <b>{Math.round(avg((m) => m.p))}g</b> protein</span>
              <span><b>{Math.round(avg((m) => m.c))}g</b> carbs</span>
              <span><b>{Math.round(avg((m) => m.cal))}</b> cal</span>
              <span><b>{totalItems}</b> items</span>
              <button className="linkbtn" onClick={regenerate}>Regenerate week</button>
              <button className="linkbtn" onClick={() => setShowTravel(true)}>
                {totalAway ? `Travel · ${totalAway} meals away` : "Add travel"}
              </button>
            </div>

            {totalAway > 0 && (
              <div className="travelbar">
                <div>
                  <div className="share-lab">Away for {totalAway} meals across {daysAway} days</div>
                  <div className="share-sub">
                    The week was built around this trip — leftovers only chain from meals that actually get cooked,
                    and nothing is scheduled to sit in the fridge past three days.
                    {famCooks ? " The family still eats from the plan, so those dinners are still cooked and shopped for." : " Nothing is cooked on those nights."}
                  </div>
                </div>
                <button className="linkbtn" onClick={() => { setAway({}); rebuildForTravel(); }}>Clear travel</button>
              </div>
            )}

            {planStale && (
              <div className="stalebar">
                <div>
                  <div className="share-lab">Plan doesn't match your travel</div>
                  <div className="share-sub">
                    You changed which meals you're away for after this plan was built. Leftover chains and
                    batch sizes were worked out for a different week.
                  </div>
                </div>
                <button className="btn-accept" onClick={rebuildForTravel}>Rebuild around travel</button>
              </div>
            )}

            {!weekStart ? (
              <div className="acceptbar">
                <div>
                  <div className="share-lab">Draft plan</div>
                  <div className="share-sub">
                    Nothing is being tracked yet. Accept it to pin real dates and start logging what you actually eat.
                  </div>
                </div>
                <div className="acceptctl">
                  <input className="datein" type="date" value={startPick} onChange={(e) => setStartPick(e.target.value)} />
                  <button className="btn-accept" onClick={acceptPlan}>Accept plan</button>
                </div>
              </div>
            ) : (
              <div className="acceptbar" data-live="1">
                <div>
                  <div className="share-lab">Week of {shortDate(weekStart)} — {shortDate(addDays(weekStart, 6))}</div>
                  <div className="share-sub">
                    {adherence.marked === 0
                      ? "Dated and live. Everything stays editable — swap a dish or reroll a day whenever the week moves."
                      : `${adherence.on} of ${adherence.marked} days on plan. Optional — the plan works without it.`}
                  </div>
                </div>
                <button className="linkbtn" onClick={startNewWeek}>Finish &amp; start next week</button>
              </div>
            )}

            <div className="weighbox">
              <div className="weigh-l">
                <div className="share-lab">Weekly weigh-in</div>
                <div className="share-sub">
                  {trend.need > 0
                    ? `${trend.rows.length} logged. ${trend.need} more and this starts correcting your ${calTarget} calorie target — three weeks of the scale beats any formula.`
                    : trend.advice.why}
                </div>
                {trend.advice && trend.advice.dir !== 0 && (
                  <button className="btn-accept wbtn" onClick={() => setCalTarget((c) => c + trend.advice.dir)}>
                    {trend.advice.dir > 0 ? "Raise" : "Lower"} target to {calTarget + trend.advice.dir}
                  </button>
                )}
              </div>
              <div className="acceptctl">
                <input className="datein wnum" type="number" inputMode="decimal" placeholder="lbs"
                  value={wIn} onChange={(e) => setWIn(e.target.value)} />
                <button className="btn-accept" onClick={logWeight}>Log</button>
              </div>
            </div>

            {history.length > 0 && (
              <div className="rotation">
                <div className="rot-head">
                  <span className="share-lab">Rotation</span>
                  <button className="linkbtn" onClick={clearHistory}>Clear history</button>
                </div>
                <div className="share-sub">
                  {history.length} past {history.length === 1 ? "week" : "weeks"} on file ·{" "}
                  {Object.keys(lastSeen).length} of {RECIPES.length} dishes used ·{" "}
                  {RECIPES.length - Object.keys(lastSeen).length} still untouched. New weeks pull from the
                  least recently cooked first.
                </div>
                <div className="rotstrip">
                  {RECIPES.map((r) => {
                    const ago = lastSeen[r.id];
                    return (
                      <span key={r.id} className="rotdot" data-fresh={ago === undefined ? 1 : 0}
                        data-recent={ago === 1 ? 1 : 0}
                        title={ago === undefined ? `${r.name} — not yet cooked` : `${r.name} — ${ago} week${ago > 1 ? "s" : ""} ago`} />
                    );
                  })}
                </div>
              </div>
            )}

            <div className="sharebox">
              <div>
                <div className="share-lab">Your share of every batch</div>
                <div className="share-sub">Batch sizes derive from this. Cooking {fmt(week.reduce((s, _, i) => s + svOf(i), 0))} servings total, {fmt(mineByDay.reduce((a, b) => a + b, 0))} of them yours.</div>
              </div>
              <div className="stepper">
                <button onClick={() => setShare((v) => Math.max(0.2, Math.round((v - 0.05) * 100) / 100))} aria-label="Smaller share">−</button>
                <span>{Math.round(share * 100)}%</span>
                <button onClick={() => setShare((v) => Math.min(0.95, Math.round((v + 0.05) * 100) / 100))} aria-label="Bigger share">+</button>
              </div>
            </div>

            {week.map((d, di) => {
              const m = dayMacros(d, away, di);
              const r = rec(d.dinner.id);
              const isOpen = openDay === d.day;
              return (
                <div className="day" key={d.day} data-open={isOpen ? 1 : 0}>
                  <div className="day-head" onClick={() => setOpenDay(isOpen ? null : d.day)}>
                    <div className="dayname">
                      {d.day}
                      {weekStart && <span className="daydate">{shortDate(dateOf(di))}</span>}
                    </div>
                    <div className="day-sum">
                      {r ? <>
                        <b>{r.name}</b>
                        {d.dinner.sides.length > 0 && ` with ${d.dinner.sides.map((x) => side(x)?.n.toLowerCase()).join(" and ")}`}
                      </> : <span className="nocook">No cooking — you're away and the family isn't following the plan</span>}
                      <div className="day-fb">
                        11am · {fbLabel(d)}
                        {staleWarnings[di] && <span className="stalewarn"> ⚠ {staleWarnings[di]}</span>}
                      </div>
                    </div>
                    <div className="pills">
                      {mealsAway(away, di) > 0 && (
                        <span className="pill pill-away">
                          {mealsAway(away, di) === 3 ? "away" : `${mealsAway(away, di)} away`}
                        </span>
                      )}
                      <span className={m.c > CARB_CEILING ? "pill pill-bad" : "pill pill-c"}>{Math.round(m.c)}c</span>
                      <span className={m.p < PROTEIN_TARGET * 0.92 ? "pill pill-bad" : "pill pill-p"}>{Math.round(m.p)}p</span>
                      <span className="pill">{Math.round(m.cal)}</span>
                    </div>
                  </div>

                  {isOpen && (
                    <div className="day-body">
                      <div className="slot">
                        <div className="slot-k"><span className="slot-t">11am — break the fast</span><span>{Math.round(fbMacros(d.fb, d.pfb).p)}g p · {Math.round(fbMacros(d.fb, d.pfb).c)}g c</span></div>
                        <div className="row">
                          <select className="sel" style={{ flex: 1, minWidth: 170 }} value={JSON.stringify(d.fb)}
                            onChange={(e) => upd(d.day, (x) => ({ ...x, fb: JSON.parse(e.target.value) }))}>
                            {priorFor(di).map((id) => <option key={id} value={JSON.stringify({ k: "left", id })}>{rec(id).name} — leftovers</option>)}
                            {FASTBREAKS.map((f) => <option key={f.id} value={JSON.stringify({ k: "fb", id: f.id })}>{f.n}</option>)}
                            <option value={JSON.stringify({ k: "rec", id: "shakshuka" })}>Shakshuka — cook fresh</option>
                          </select>
                          <div className="stepper">
                            <button onClick={() => setPfb(d.day, -0.25)} aria-label="Smaller">−</button>
                            <span>{d.pfb || 1}× plate</span>
                            <button onClick={() => setPfb(d.day, 0.25)} aria-label="Bigger">+</button>
                          </div>
                        </div>
                      </div>

                      <div className="slot">
                        <div className="slot-k"><span className="slot-t">2:30pm — snack</span><span>{snk(d.snack) ? `${snk(d.snack).m.p}g p · ${snk(d.snack).m.c}g c` : ""}</span></div>
                        <select className="sel" value={d.snack} onChange={(e) => upd(d.day, (x) => ({ ...x, snack: e.target.value }))}>
                          {SNACKS.map((s) => <option key={s.id} value={s.id}>{s.n} — {s.m.p}g protein</option>)}
                        </select>
                      </div>

                      <div className="slot">
                        <div className="slot-k"><span className="slot-t">6pm — dinner</span><span>{r ? `${Math.round(plateMacros(d.dinner).p)}g p · ${Math.round(plateMacros(d.dinner).c)}g c` : "away"}</span></div>
                        {!r && <div className="nocookbox">Nothing is scheduled, cooked, or shopped for this night. Turn on “family still cooks” in Travel if they should eat from the plan.</div>}
                        {r && <>
                        <div className="row">
                          <select className="sel" style={{ flex: 1, minWidth: 170 }} value={d.dinner.id} onChange={(e) => setDinner(d.day, e.target.value)}>
                            {RECIPES.map((x) => <option key={x.id} value={x.id}>{x.name} — {x.time}</option>)}
                          </select>
                          <div className="stepper">
                            <button onClick={() => setP(d.day, -0.25)} aria-label="Smaller">−</button>
                            <span>{d.dinner.p || 1}× plate</span>
                            <button onClick={() => setP(d.day, 0.25)} aria-label="Bigger">+</button>
                          </div>
                          <div className="stepper">
                            <button onClick={() => setSv(d.day, -1, svOf(di))} aria-label="Cook less">−</button>
                            <span>cook {svOf(di)}</span>
                            <button onClick={() => setSv(d.day, 1, svOf(di))} aria-label="Cook more">+</button>
                          </div>
                        </div>
                        <div className="sublab" style={{ color: "var(--herb)" }}>
                          You eat {fmt(mineByDay[di])} of {svOf(di)} · {fmt(Math.max(0, svOf(di) - mineByDay[di]))} for the family
                          {d.dinner.svLock !== undefined && <> · <button className="linkbtn" style={{ fontSize: 10 }} onClick={() => clearSv(d.day)}>back to auto</button></>}
                        </div>

                        <div className="sublab">Sides</div>
                        <div className="chips">
                          {SIDES.map((s) => (
                            <button key={s.id} className="chip" data-on={d.dinner.sides.includes(s.id) ? 1 : 0} onClick={() => toggle(d.day, "sides", s.id)}>
                              {s.n}<span className="chip-c">{s.m.c}g</span>
                            </button>
                          ))}
                        </div>
                        <div className="sublab">Add-ons</div>
                        <div className="chips">
                          {ADDONS.map((a) => (
                            <button key={a.id} className="chip" data-kind="add" data-on={d.dinner.addons.includes(a.id) ? 1 : 0} onClick={() => toggle(d.day, "addons", a.id)}>
                              {a.n}<span className="chip-c">{a.m.c}g</span>
                            </button>
                          ))}
                        </div>
                        <div className="sublab">For the family <span className="lc">— bought, not counted against you</span></div>
                        <div className="chips">
                          {FAMILY.map((f) => (
                            <button key={f.id} className="chip" data-kind="fam" data-on={(d.dinner.family || []).includes(f.id) ? 1 : 0} onClick={() => toggle(d.day, "family", f.id)}>
                              {f.n}
                            </button>
                          ))}
                        </div>
                        <div className="dayacts">
                          <button className="peek" onClick={() => { setDayTab(d.day); setView("day"); }}>Open {d.day} →</button>
                          <button className="peek" onClick={() => rerollDay(di)}>Reroll this day ↻</button>
                        </div>
                        </>}
                      </div>

                      <div className="rails">
                        <Rail val={m.c} max={CARB_CEILING} label="Carbs" ceiling />
                        <Rail val={m.p} max={PROTEIN_TARGET} label="Protein" />
                        <Rail val={m.cal} max={calTarget} label="Calories" />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </>
        )}

        {/* ---------------- MY DAY ---------------- */}
        {view === "day" && D && (() => {
          const m = dayMacros(D, away, dIdx);
          const L = logOf(dIdx);
          const r = rec(D.dinner.id);
          const sv = svOf(dIdx);
          const fbm = fbMacros(D.fb, D.pfb);
          const sn = snk(D.snack);
          const plate = r ? plateMacros(D.dinner) : zero();
          return (
            <>
              <div className="daypick">
                {week.map((d, i) => (
                  <button key={d.day} className="dpk" data-on={d.day === dayTab ? 1 : 0}
                    data-today={weekStart && dateOf(i) === todayISO() ? 1 : 0}
                    onClick={() => setDayTab(d.day)}>
                    {d.day}
                    {weekStart && <span className="dpk-d">{shortDate(dateOf(i))}</span>}
                  </button>
                ))}
              </div>

              {weekStart && (
                <div className="dayhead">
                  <div className="dayhead-t">{longDate(dateOf(dIdx))}</div>
                  {dateOf(dIdx) === todayISO() && <span className="todaytag">today</span>}
                  <button className="stat dayflag" data-s={L.day === "on" ? "ate" : L.day === "off" ? "skipped" : "planned"}
                    onClick={() => markDay(dIdx)}>
                    {L.day === "on" ? "✓ on plan" : L.day === "off" ? "✕ off plan" : "how'd it go?"}
                  </button>
                </div>
              )}
              <div className="rails railtop">
                <Rail val={m.c} max={CARB_CEILING} label="Carbs" ceiling />
                <Rail val={m.p} max={PROTEIN_TARGET} label="Protein" />
                <Rail val={m.cal} max={calTarget} label="Calories" />
              </div>

              <div className="list-head">
                <span className="list-aisle">What you eat</span>
                <span className="list-ct">3 meals</span>
              </div>

              <div className="meal" data-away={isAway(dIdx, "fb") ? 1 : 0}>
                <div className="meal-time">11:00</div>
                <div className="meal-body">
                  <div className="meal-name">{fbLabel(D)}</div>
                  <div className="meal-detail">
                    {D.fb.k === "fb" ? fbrk(D.fb.id).how : `${fmt(D.pfb || 1)} portion${(D.pfb || 1) > 1 ? "s" : ""} — ${rec(D.fb.id).leftover}`}
                  </div>
                </div>
                <div className="meal-mac"><b>{Math.round(fbm.p)}g</b> p<br /><span>{Math.round(fbm.c)}g c · {Math.round(fbm.cal)}</span></div>
                <button className="stat awaybtn" data-s={isAway(dIdx, "fb") ? "skipped" : "planned"} onClick={() => toggleAway(dIdx, "fb")}>
                  {isAway(dIdx, "fb") ? "away" : "home"}
                </button>
              </div>

              <div className="meal" data-away={isAway(dIdx, "snack") ? 1 : 0}>
                <div className="meal-time">14:30</div>
                <div className="meal-body">
                  <div className="meal-name">{sn ? sn.n : "—"}</div>
                  <div className="meal-detail">Protein anchor for the gap between meals.</div>
                </div>
                <div className="meal-mac"><b>{sn ? sn.m.p : 0}g</b> p<br /><span>{sn ? sn.m.c : 0}g c · {sn ? sn.m.cal : 0}</span></div>
                <button className="stat awaybtn" data-s={isAway(dIdx, "snack") ? "skipped" : "planned"} onClick={() => toggleAway(dIdx, "snack")}>
                  {isAway(dIdx, "snack") ? "away" : "home"}
                </button>
              </div>

              <div className="meal" data-away={isAway(dIdx, "dinner") ? 1 : 0}>
                <div className="meal-time">18:00</div>
                <div className="meal-body">
                  <div className="meal-name">{r ? r.name : "Nothing scheduled"}</div>
                  <div className="meal-detail">
                    {!r ? "You're away and the family isn't following the plan." : <>
                    {fmt(D.dinner.p || 1)}× plate
                    {D.dinner.sides.length > 0 && ` · ${D.dinner.sides.map((s) => side(s).n).join(", ")}`}
                    {D.dinner.addons.length > 0 && ` · ${D.dinner.addons.map((a) => addon(a).n).join(", ")}`}
                    {(D.dinner.family || []).length > 0 && <span className="famnote"> · family: {D.dinner.family.map((f) => fam(f).n.toLowerCase()).join(", ")}</span>}
                    </>}
                  </div>
                </div>
                <div className="meal-mac">{r ? <><b>{Math.round(plate.p)}g</b> p<br /><span>{Math.round(plate.c)}g c · {Math.round(plate.cal)}</span></> : <span>—</span>}</div>
                <button className="stat awaybtn" data-s={isAway(dIdx, "dinner") ? "skipped" : "planned"} onClick={() => toggleAway(dIdx, "dinner")}>
                  {isAway(dIdx, "dinner") ? "away" : "home"}
                </button>
              </div>

              <div className="list-head">
                <span className="list-aisle">{sv === 0 ? "Nothing to cook" : "Cook today"}</span>
                <span className="list-ct">{sv === 0 ? (r ? "you're away" : "no meal scheduled") : `${fmt(sv)} servings`}</span>
              </div>
              {sv > 0 && <div className="cookplan">
                Cooking <b>{fmt(sv)}</b> · you take <b>{fmt(mineByDay[dIdx])}</b> across{" "}
                {usesByDay[dIdx].map((u) => `${u.day} ${u.slot}`).join(", ")} · <b>{fmt(Math.max(0, sv - mineByDay[dIdx]))}</b> for the family
                {weekStart && sv > 0 && (
                  <button className="stat cookstat" data-s={L.cooked ? "ate" : "planned"} onClick={() => toggleCooked(dIdx)}>
                    {L.cooked ? "✓ cooked" : "mark cooked"}
                  </button>
                )}
              </div>}
              {sv > 0 && r && <ScaledRecipe r={r} sv={sv} />}
              {sv === 0 && !r && (
                <div className="nocookbox big">
                  No meal is planned for tonight. You're travelling and the family isn't cooking from the plan —
                  nothing is scheduled, nothing was bought. Flip “family still cooks” in Travel to change that.
                </div>
              )}

              {D.fb.k === "rec" && (
                <>
                  <div className="list-head"><span className="list-aisle">Also cook this morning</span></div>
                  <ScaledRecipe r={rec(D.fb.id)} sv={Math.max(1, Math.ceil((D.pfb || 1) / share))} />
                </>
              )}

              {r && D.dinner.sides.length > 0 && (
                <>
                  <div className="list-head"><span className="list-aisle">Sides</span></div>
                  {D.dinner.sides.map((s) => (
                    <div className="simple" key={s}>
                      <div className="simple-t">{side(s).n}</div>
                      <div className="simple-h">{side(s).how}</div>
                    </div>
                  ))}
                  <div style={{ height: 40 }} />
                </>
              )}
            </>
          );
        })()}

        {/* ---------------- SHOPPING ---------------- */}
        {view === "list" && (
          <>
            <div className="summary">
              <span><b>{doneItems}</b> of <b>{totalItems}</b> picked up</span>
              <button className="linkbtn" onClick={() => setShowPantry(true)}>Pantry audit</button>
              <button className="linkbtn" onClick={() => setChecked({})}>Clear checks</button>
            </div>

            {AISLES.filter((a) => aisleItems[a]).map((aisle) => (
              <section key={aisle}>
                <div className="list-head"><span className="list-aisle">{aisle}</span><span className="list-ct">{aisleItems[aisle].length}</span></div>
                {aisleItems[aisle].map((i) => (
                  <Row key={i.key} i={i} on={checked[i.key]}
                    onClick={() => setChecked((c) => ({ ...c, [i.key]: !c[i.key] }))} />
                ))}
              </section>
            ))}

            {shopping.verify.length > 0 && (
              <section>
                <div className="list-head verify-head">
                  <span className="list-aisle">Verify supply</span>
                  <span className="list-ct">{shopping.verify.length}</span>
                </div>
                <div className="verify-note">
                  Staples this week uses in unusual quantity. Check the jar before you go
                  rather than finding out mid-cook.
                </div>
                {shopping.verify.map((i) => (
                  <Row key={i.key} i={i} on={checked[i.key]}
                    onClick={() => setChecked((c) => ({ ...c, [i.key]: !c[i.key] }))} />
                ))}
              </section>
            )}

            {shopping.onhand.length > 0 && (
              <section>
                <div className="list-head onhand-head" onClick={() => setShowOnHand((v) => !v)}>
                  <span className="list-aisle">Assumed on hand</span>
                  <span className="list-ct">{shopping.onhand.length} · {showOnHand ? "hide" : "show"}</span>
                </div>
                {showOnHand && (
                  <>
                    <div className="verify-note">
                      Pinches and teaspoons out of jars you already own. Nothing to buy.
                    </div>
                    {shopping.onhand.map((i) => <Row key={i.key} i={i} muted />)}
                  </>
                )}
              </section>
            )}
            <div style={{ height: 40 }} />
          </>
        )}

      </main>

      {showLib && (
        <div className="sheet-wrap" onClick={() => setShowLib(false)}>
          <div className="sheet libmodal" onClick={(e) => e.stopPropagation()}>
            <button className="sheet-close" onClick={() => setShowLib(false)} aria-label="Close library">✕</button>
            <div className="eyebrow">The database</div>
            <h2 className="sheet-title">Library</h2>
            <p className="sheet-sub">Everything the planner draws from. Tap a dinner for the full recipe.</p>
          <>
            <div className="list-head"><span className="list-aisle">Dinners</span><span className="list-ct">{RECIPES.length}</span></div>
            <div className="grid">
              {RECIPES.map((r) => (
                <button key={r.id} className="card" onClick={() => setSheet(r.id)}>
                  <div className="eyebrow">{r.cuisine}{r.mine && <span className="tag-mine">yours</span>}</div>
                  <h3>{r.name}</h3>
                  <p className="card-sub">{r.sub}</p>
                  <div className="card-foot"><span><b>{r.m.p}g</b> pro</span><span><b>{r.m.c}g</b> carb</span><span>{r.time}</span></div>
                </button>
              ))}
            </div>
            {[["Sides", SIDES], ["Add-ons", ADDONS], ["Snacks", SNACKS], ["Fast-breaks", FASTBREAKS]].map(([label, arr]) => (
              <React.Fragment key={label}>
                <div className="list-head"><span className="list-aisle">{label}</span><span className="list-ct">{arr.length}</span></div>
                <div style={{ marginTop: 14 }}>
                  {arr.map((x) => (
                    <div className="simple" key={x.id}>
                      <div className="simple-t">{x.n}</div>
                      <div className="simple-m">
                        {x.s ? `${x.s} · ` : ""}{x.m.p}g protein · {x.m.c}g net carbs · {x.m.cal} cal
                      </div>
                      {x.how && <div className="simple-h">{x.how}</div>}
                    </div>
                  ))}
                </div>
              </React.Fragment>
            ))}
            <div style={{ height: 40 }} />
          </>

          </div>
        </div>
      )}

      {showTravel && (
        <div className="sheet-wrap" onClick={() => setShowTravel(false)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()}>
            <button className="sheet-close" onClick={() => setShowTravel(false)} aria-label="Close">✕</button>
            <div className="eyebrow">Plan</div>
            <h2 className="sheet-title">Travel</h2>
            <p className="sheet-sub">
              Trips rarely start at midnight. Pick the first meal you'll miss and the last —
              you might be home for lunch and gone by dinner the same day.
            </p>

            <h3 className="sec-h">Away from</h3>
            <div className="row">
              <select className="sel" style={{ flex: 1 }} value={trip.fromDay} onChange={(e) => setTrip((t) => ({ ...t, fromDay: +e.target.value }))}>
                {week.map((d, i) => <option key={d.day} value={i}>{d.day}{weekStart ? ` ${shortDate(dateOf(i))}` : ""}</option>)}
              </select>
              <select className="sel" style={{ flex: 1 }} value={trip.fromSlot} onChange={(e) => setTrip((t) => ({ ...t, fromSlot: e.target.value }))}>
                {SLOTS.map((sl) => <option key={sl} value={sl}>{SLOT_LABEL[sl]}</option>)}
              </select>
            </div>

            <h3 className="sec-h">Back after</h3>
            <div className="row">
              <select className="sel" style={{ flex: 1 }} value={trip.toDay} onChange={(e) => setTrip((t) => ({ ...t, toDay: +e.target.value }))}>
                {week.map((d, i) => <option key={d.day} value={i}>{d.day}{weekStart ? ` ${shortDate(dateOf(i))}` : ""}</option>)}
              </select>
              <select className="sel" style={{ flex: 1 }} value={trip.toSlot} onChange={(e) => setTrip((t) => ({ ...t, toSlot: e.target.value }))}>
                {SLOTS.map((sl) => <option key={sl} value={sl}>{SLOT_LABEL[sl]}</option>)}
              </select>
            </div>

            <div className="tripcount">
              {(() => {
                const n = Object.keys(awaySet(trip.fromDay, trip.fromSlot, trip.toDay, trip.toSlot)).length;
                if (!n) return "That range runs backwards — the return meal has to come after the departure.";
                const back = mealIndex(trip.toDay, trip.toSlot) + 1;
                const bd = Math.floor(back / 3), bs = SLOTS[back % 3];
                return `${n} meals away. First meal back: ${bd < 7 ? `${week[bd].day} ${SLOT_LABEL[bs]}` : "next week"}.`;
              })()}
            </div>

            <label className="famtoggle">
              <input type="checkbox" checked={famCooks} onChange={(e) => setFamCooks(e.target.checked)} />
              <span>
                <b>Family still cooks from the plan while I'm away</b>
                <em>On: those dinners stay on the shopping list, sized for them alone. Off: nothing is cooked or bought for those nights.</em>
              </span>
            </label>

            <button className="btn-accept tripbtn" onClick={applyTrip}>Apply &amp; rebuild the week</button>
            {totalAway > 0 && <button className="linkbtn tripclear" onClick={() => { setAway({}); rebuildForTravel(); setShowTravel(false); }}>Clear all travel</button>}
          </div>
        </div>
      )}

      {showPantry && (
        <div className="sheet-wrap" onClick={() => setShowPantry(false)}>
          <div className="sheet libmodal" onClick={(e) => e.stopPropagation()}>
            <button className="sheet-close" onClick={() => setShowPantry(false)} aria-label="Close">✕</button>
            <div className="eyebrow">Shopping</div>
            <h2 className="sheet-title">Pantry audit</h2>
            <p className="sheet-sub">
              Checked items are assumed on hand and stay off the weekly list. They resurface under
              Verify supply only when a week burns through an unusual amount — 3 tbsp of a spice,
              a cup of a bulk liquid, or a whole jar.
            </p>

            <div className="audit-acts">
              <button className="linkbtn" onClick={() => setPantry(Object.fromEntries(STAPLE_CANDIDATES.map((c) => [c.name, true])))}>Check all</button>
              <button className="linkbtn" onClick={() => setPantry(Object.fromEntries(STAPLE_CANDIDATES.map((c) => [c.name, false])))}>Uncheck all</button>
              <button className="linkbtn" onClick={() => setPantry(defaultPantry())}>Reset to defaults</button>
              <span className="audit-ct">{Object.values(pantry).filter(Boolean).length} of {STAPLE_CANDIDATES.length} on hand</span>
            </div>

            {["Spices", "Pantry"].map((aisle) => (
              <section key={aisle}>
                <div className="list-head"><span className="list-aisle">{aisle}</span>
                  <span className="list-ct">{STAPLE_CANDIDATES.filter((c) => c.aisle === aisle).length}</span></div>
                {STAPLE_CANDIDATES.filter((c) => c.aisle === aisle).map((c) => {
                  const u = usage[c.name];
                  const heavy = u && needsCheck(u);
                  return (
                    <div key={c.name} className="item" data-on={pantry[c.name] ? 1 : 0}
                      onClick={() => setPantry((v) => ({ ...v, [c.name]: !v[c.name] }))}>
                      <span className="box" data-on={pantry[c.name] ? 1 : 0}>✓</span>
                      <span className="item-n">{c.name}</span>
                      <span className="audit-use" data-heavy={heavy ? 1 : 0}>
                        {u ? (() => { const [q, un] = pretty(u.q, u.unit, u.dim, u.name); return `${fmt(q)} ${un}`; })() : "—"}
                      </span>
                    </div>
                  );
                })}
              </section>
            ))}
            <div style={{ height: 20 }} />
          </div>
        </div>
      )}

      {sheet && <Sheet r={rec(sheet)} onClose={() => setSheet(null)} />}
    </div>
  );
}
