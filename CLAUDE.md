# Keto Kitchen — project spec

## What this is

A private meal planner for one household. It generates a week of keto dinners,
derives a shopping list from that plan, and shows a per-day cooking agenda with
recipes scaled to the batch size actually being cooked.

A working single-file React prototype exists at `keto-kitchen.jsx` (~2,000 lines).
**It is the specification.** The domain logic in it is tested and correct; it was
built iteratively against real constraints and several non-obvious bugs have
already been found and fixed. Port it — do not reimplement it from this document.
This document exists so you understand *why* the code is the way it is and which
parts must not drift.

## The user

One person, keto, tracking against hard numeric targets, cooking for a family of
five who do not eat keto. He travels for work mid-week. He uses the shopping list
in a grocery store on a phone. His wife may need read access to the plan and list.

---

# Part 1 — Domain invariants

These are the rules the app exists to enforce. Every one of them is currently
covered by the generator and must remain covered.

## Targets

| Constant | Value | Notes |
|---|---|---|
| `CARB_CEILING` | 25g net | Hard ceiling. Never exceeded. |
| `PROTEIN_TARGET` | 175g | Floor, not a target to hit exactly. |
| `CAL_TARGET` | 2250 | User-editable; driven by the weigh-in loop. |
| `share` | 0.6 | His portion of each batch. User-editable. |

## Meal structure

Three slots per day, 16:8 window: `fb` (11am, breaks the fast), `snack` (2:30pm),
`dinner` (6pm). Slots are indexed `dayIdx * 3 + slotIdx` so a travel range can be
expressed as a contiguous span. **There is no breakfast.**

## Generator rules

- No dish repeats within a week.
- No two adjacent days share a cuisine.
- Weeknights (Mon–Fri): `activeMin <= 45` **and** `totalMin <= 540`.
  The wall-clock cap is deliberate — an 8-hour slow cooker started before work is
  a fine Tuesday; a 12-hour brisket is not. Checking only hands-on time is a bug
  that has already been made once.
- Sunday seeds the week with a reheatable batch dish (unless he's away for it).
- Leftovers may only chain from a dinner that is **actually cooked** and is
  **at most 3 days old**.
- A dish may be claimed as leftovers at most twice.
- Portion solving happens per day across `pfb` (fast-break multiplier), snack
  choice, and `p` (dinner plate multiplier). `solveDay` returns `ok: false` when
  targets can't be met, and the generator then tries a different fast-break rather
  than shipping a short day. **This is load-bearing** — an earlier version silently
  produced 130g-protein days.

## Batch sizing

```
svOf(i) =
  svLock ?? (
    dinner.id == null        -> 0    // no meal scheduled at all
    away && !famCooks        -> 0    // nobody's eating it
    mine == 0                -> 2    // family only
    else                     -> ceil(mine / share)
  )
```

`mine` = his dinner portion plus every leftover portion attributed back to that
batch. Attribution walks backward to the most recent prior cook of that dish.

## Travel

Travel is **meal-level, not day-level** — he can be home for Tuesday lunch and
gone by Tuesday dinner. A trip is a span from one meal slot to another.

- Away meals contribute nothing to macros and nothing to the shopping list.
- `famCooks` toggle: when off, dinners on away nights are **not scheduled at all**
  — no dish is chosen, none is consumed from the rotation, nothing is bought.
  When on, they're cooked at family-only size.
- Daily targets scale to meals present: a two-thirds day targets `175 * 2/3`
  protein and `25 * 2/3` carbs. Scaling the carb ceiling is intentional — it
  leaves headroom for whatever he eats on the road.
- Changing travel after generation must trigger a rebuild, not a filter.
  The app tracks a `builtFor` signature and shows a rebuild prompt on drift.

## Ingredient normalization

The shopping list must never split one item across two lines. This layer exists
because recipe ingredients are free text and drift:

- `CANON` — ~55 aliases mapping name variants to one canonical entry, preserving
  prep detail as a separate note (`pork shoulder — cubed, sliced thin`).
- `UNIT_ALIAS` — plural unit forms collapse to singular.
- Volumes collapse to teaspoons, weights to ounces, then scale back up for
  display via `pretty()`.
- `BRIDGE` — cross-dimension conversions (1 bacon slice ≈ 1 oz, 1 garlic head ≈
  12 cloves, 1 bone-in thigh ≈ 0.375 lb).
- Store-practical rounding: quarter-cups, quarter-pounds, whole ounces.
- `plural()` pluralizes bare-count item names, and must not double-pluralize
  names that are already plural.

Without this the same list showed salt five times and garlic twice.

## Pantry staples

65 Pantry/Spices items are auditable; 51 default to "on hand". Staples stay off
the weekly list unless the week burns through an unusual amount, which surfaces
them under **Verify supply**. Thresholds are tiered — a flat threshold flagged
16 items a week and was useless:

- Spices and pastes: 3 tbsp
- Bulk liquids (`BULK` set — oils, vinegars, soy, fish sauce, mayo, salt, pepper): 1 cup
- Countables: one jar/can/tin, or ten loose units

## Weigh-in loop

Three or more weight entries compute lb/week and propose a calorie adjustment:
`> 2.5 lb/wk` → +250, `< 1 lb/wk` → −200, otherwise hold. Applying it changes
`calTarget`, which flows into the generator.

## Planner, not a log

Deliberate product decision. Do **not** add meal-by-meal adherence tracking,
compliance scoring, or streaks. The single optional per-day on-plan/off-plan tap
and the mark-cooked flag are the entire logging surface. The plan stays fully
editable after acceptance — including regenerate and per-day reroll — because the
moment a week breaks is exactly when replanning matters.

---

# Part 2 — Data

Ship the prototype's data as-is. Extract to typed modules, change no values.

| Collection | Count |
|---|---|
| `RECIPES` | 27 dinners, 14 cuisines |
| `SIDES` | 12 |
| `ADDONS` | 12 |
| `SNACKS` | 9 |
| `FASTBREAKS` | 4 standalone |
| `FAMILY` | 14 carb vehicles |
| `STAPLE_CANDIDATES` | 65 derived |

Two recipes are the user's own and are tagged `mine: true` — preserve that flag,
it renders a badge.

**Macros are hand-entered estimates, not computed from ingredients.** This is a
known limitation. Editing a recipe's ingredients does not change its macros. Do
not build the USDA-derived pipeline yet (see Deferred).

---

# Part 3 — Target architecture

## Stack

- **Vite + React + TypeScript.** Not Next.js — no SSR or SEO need for a private app.
- **Supabase** for auth (magic link) and Postgres.
- **Vercel** for hosting.
- **Vitest** for tests.
- Keep the existing CSS approach (single stylesheet, CSS custom properties). Do
  not introduce Tailwind or a component library. The visual design is settled.

## Persistence

State is already a single JSON blob. Keep it that way initially.

```sql
create table app_state (
  household_id uuid primary key,
  data jsonb not null,
  updated_at timestamptz default now()
);
create table household_members (
  household_id uuid,
  user_id uuid references auth.users,
  primary key (household_id, user_id)
);
alter table app_state enable row level security;
create policy "members read/write" on app_state for all
  using (exists (
    select 1 from household_members m
    where m.household_id = app_state.household_id
      and m.user_id = auth.uid()
  ));
```

**Key on `household_id`, not `user_id`, from day one.** His wife may need access,
and retrofitting this is a migration.

Debounce saves ~2s and flush on unmount. Every chip toggle currently triggers a
write; locally that's free, over a network it isn't.

## Module split

```
src/
  data/          recipes.ts sides.ts addons.ts snacks.ts fastbreaks.ts family.ts pantry.ts
  domain/        targets.ts normalize.ts units.ts generate.ts solve.ts batch.ts travel.ts shopping.ts dates.ts
  state/         useAppState.ts (persistence, debounce, migration)
  ui/            Plan/ Day/ Shopping/ Library/ shared/
  styles.css
```

`domain/` must be pure functions with no React imports. That's what makes the
property tests possible.

---

# Part 4 — Order of work

## Phase 0 — data safety (do this first)

Add **export/import JSON** to the prototype before anything else. The user's live
plan, pantry audit, weight log, and 12 weeks of rotation history are in the
artifact's storage and will be lost otherwise. This has a deadline; nothing else does.

## Phase 1 — scaffold and port

Repo, TS config, module split, types. Port domain logic **unchanged in behaviour**.
Land the test suite in this phase, not later.

## Phase 2 — auth and persistence

Magic-link auth, the schema above, migration from the exported JSON blob.

## Phase 3 — PWA

Service worker, IndexedDB cache, background sync for shopping check-offs. He will
use this in a grocery store with two bars of signal; a spinner in that moment is
what kills the habit.

## Phase 4 — saved weeks

Past weeks are archived and drive rotation but aren't browsable. He has already
lost a week's plan once. A reopenable history list closes that.

## Deferred — do not build yet

- Normalized ingredient entities and USDA-computed macros. Correct eventually,
  premature at 27 recipes.
- Recipe import from URLs.
- CP-SAT or any external solver. Brute force over portions runs in ~1ms and stays
  readable. Only justified if budget or pantry-use constraints get added, and even
  then try local search on the existing generator first.

---

# Part 5 — Testing

Port the fuzz harness. It is the most valuable artifact in the project and it has
caught four real bugs.

**Property test, minimum 1,000 generated weeks, across three modes** (no travel /
travel with family cooking / travel with nobody cooking). Assert for every day:

- protein ≥ floor scaled by meals present
- net carbs ≤ ceiling scaled by meals present
- calories ≤ target × 1.12
- no dish repeats within a week
- weeknight dishes respect both `activeMin` and `totalMin` caps
- every leftover fast-break references a dish cooked earlier that week, ≤3 days prior,
  on a night that is actually cooked
- away-and-not-cooked nights have `dinner.id === null`
- rerolling a day leaves the week valid

**Unit tests** for `normalize`/`pretty` — every alias resolves, no item appears
twice in an aggregated list, no double-pluralization, unit conversions round-trip.

**Date tests** across month, year, and leap-year rollovers. Dates are `YYYY-MM-DD`
strings parsed in local time — do not switch to `Date` objects or UTC.

Make the property test a CI gate. It matters more than any framework choice here.

---

# Part 6 — Working agreement

- **Ask before changing domain behaviour.** Refactoring structure is fine;
  changing what the generator produces is not, unless it's a bug.
- **Show the fuzz output** after any change to `domain/`.
- Don't add features not in this spec. The scope has been deliberately narrowed
  twice already.
- Prefer deleting dead code to leaving it. When adherence tracking was cut, the
  code was removed, not commented out.
- Numbers in the data are estimates the user has reviewed. Don't "correct" them.
