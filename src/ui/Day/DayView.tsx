import type { AppState } from "../../state/useAppState";
import { fmt } from "../../domain/units";
import { dayMacros } from "../../domain/travel";
import { rec, side, addon, fam, fbrk, snk, plateMacros, fbMacros, zero } from "../../domain/macros";
import { CARB_CEILING, PROTEIN_TARGET } from "../../domain/targets";
import { shortDate, longDate, todayISO } from "../../domain/dates";
import { Rail } from "../shared/Rail";
import { ScaledRecipe } from "../shared/ScaledRecipe";

export function DayView({ app }: { app: AppState }) {
  const {
    week, dayTab, setDayTab, dIdx, D, weekStart, dateOf, logOf, markDay, isAway, toggleAway, svOf, mine, uses,
    toggleCooked, fbLabel, share, calTarget, away,
  } = app;

  if (!D) return null;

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
          <button
            key={d.day}
            className="dpk"
            data-on={d.day === dayTab ? 1 : 0}
            data-today={weekStart && dateOf(i) === todayISO() ? 1 : 0}
            onClick={() => setDayTab(d.day)}
          >
            {d.day}
            {weekStart && <span className="dpk-d">{shortDate(dateOf(i)!)}</span>}
          </button>
        ))}
      </div>

      {weekStart && (
        <div className="dayhead">
          <div className="dayhead-t">{longDate(dateOf(dIdx)!)}</div>
          {dateOf(dIdx) === todayISO() && <span className="todaytag">today</span>}
          <button
            className="stat dayflag"
            data-s={L.day === "on" ? "ate" : L.day === "off" ? "skipped" : "planned"}
            onClick={() => markDay(dIdx)}
          >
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
            {D.fb.k === "fb"
              ? fbrk(D.fb.id)!.how
              : `${fmt(D.pfb || 1)} portion${(D.pfb || 1) > 1 ? "s" : ""} — ${rec(D.fb.id)!.leftover}`}
          </div>
        </div>
        <div className="meal-mac">
          <b>{Math.round(fbm.p)}g</b> p<br />
          <span>
            {Math.round(fbm.c)}g c · {Math.round(fbm.cal)}
          </span>
        </div>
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
        <div className="meal-mac">
          <b>{sn ? sn.m.p : 0}g</b> p<br />
          <span>
            {sn ? sn.m.c : 0}g c · {sn ? sn.m.cal : 0}
          </span>
        </div>
        <button className="stat awaybtn" data-s={isAway(dIdx, "snack") ? "skipped" : "planned"} onClick={() => toggleAway(dIdx, "snack")}>
          {isAway(dIdx, "snack") ? "away" : "home"}
        </button>
      </div>

      <div className="meal" data-away={isAway(dIdx, "dinner") ? 1 : 0}>
        <div className="meal-time">18:00</div>
        <div className="meal-body">
          <div className="meal-name">{r ? r.name : "Nothing scheduled"}</div>
          <div className="meal-detail">
            {!r ? (
              "You're away and the family isn't following the plan."
            ) : (
              <>
                {fmt(D.dinner.p || 1)}× plate
                {D.dinner.sides.length > 0 && ` · ${D.dinner.sides.map((s) => side(s)!.n).join(", ")}`}
                {D.dinner.addons.length > 0 && ` · ${D.dinner.addons.map((a) => addon(a)!.n).join(", ")}`}
                {(D.dinner.family || []).length > 0 && (
                  <span className="famnote"> · family: {D.dinner.family.map((f) => fam(f)!.n.toLowerCase()).join(", ")}</span>
                )}
              </>
            )}
          </div>
        </div>
        <div className="meal-mac">
          {r ? (
            <>
              <b>{Math.round(plate.p)}g</b> p<br />
              <span>
                {Math.round(plate.c)}g c · {Math.round(plate.cal)}
              </span>
            </>
          ) : (
            <span>—</span>
          )}
        </div>
        <button className="stat awaybtn" data-s={isAway(dIdx, "dinner") ? "skipped" : "planned"} onClick={() => toggleAway(dIdx, "dinner")}>
          {isAway(dIdx, "dinner") ? "away" : "home"}
        </button>
      </div>

      <div className="list-head">
        <span className="list-aisle">{sv === 0 ? "Nothing to cook" : "Cook today"}</span>
        <span className="list-ct">{sv === 0 ? (r ? "you're away" : "no meal scheduled") : `${fmt(sv)} servings`}</span>
      </div>
      {sv > 0 && (
        <div className="cookplan">
          Cooking <b>{fmt(sv)}</b> · you take <b>{fmt(mine[dIdx])}</b> across{" "}
          {uses[dIdx].map((u) => `${u.day} ${u.slot}`).join(", ")} · <b>{fmt(Math.max(0, sv - mine[dIdx]))}</b> for the family
          {weekStart && sv > 0 && (
            <button className="stat cookstat" data-s={L.cooked ? "ate" : "planned"} onClick={() => toggleCooked(dIdx)}>
              {L.cooked ? "✓ cooked" : "mark cooked"}
            </button>
          )}
        </div>
      )}
      {sv > 0 && r && <ScaledRecipe r={r} sv={sv} />}
      {sv === 0 && !r && (
        <div className="nocookbox big">
          No meal is planned for tonight. You're travelling and the family isn't cooking from the plan — nothing is
          scheduled, nothing was bought. Flip “family still cooks” in Travel to change that.
        </div>
      )}

      {D.fb.k === "rec" && (
        <>
          <div className="list-head">
            <span className="list-aisle">Also cook this morning</span>
          </div>
          <ScaledRecipe r={rec(D.fb.id)!} sv={Math.max(1, Math.ceil((D.pfb || 1) / share))} />
        </>
      )}

      {r && D.dinner.sides.length > 0 && (
        <>
          <div className="list-head">
            <span className="list-aisle">Sides</span>
          </div>
          {D.dinner.sides.map((s) => (
            <div className="simple" key={s}>
              <div className="simple-t">{side(s)!.n}</div>
              <div className="simple-h">{side(s)!.how}</div>
            </div>
          ))}
          <div style={{ height: 40 }} />
        </>
      )}
    </>
  );
}
