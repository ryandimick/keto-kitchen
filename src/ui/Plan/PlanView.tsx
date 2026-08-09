import type { AppState } from "../../state/useAppState";
import { fmt } from "../../domain/units";
import { dayMacros, mealsAway } from "../../domain/travel";
import { rec, side, plateMacros, fbMacros, snk } from "../../domain/macros";
import { CARB_CEILING, PROTEIN_TARGET } from "../../domain/targets";
import { shortDate, addDays } from "../../domain/dates";
import { RECIPES } from "../../data/recipes";
import { SIDES } from "../../data/sides";
import { ADDONS } from "../../data/addons";
import { FAMILY } from "../../data/family";
import { SNACKS } from "../../data/snacks";
import { FASTBREAKS } from "../../data/fastbreaks";
import { Rail } from "../shared/Rail";

export function PlanView({ app }: { app: AppState }) {
  const {
    avg, totalItems, regenerate, setShowTravel, totalAway, daysAway, famCooks, setAway, rebuildForTravel,
    planStale, weekStart, adherence, startPick, setStartPick, acceptPlan, startNewWeek, trend, calTarget,
    setCalTarget, wIn, setWIn, logWeight, history, lastSeen, clearHistory, share, setShare, svOf, mine, week,
    openDay, setOpenDay, dateOf, stale, fbLabel, upd, setDinner, toggle, setP, setPfb, setSv, clearSv,
    priorFor, setDayTab, setView, rerollDay,
  } = app;

  return (
    <>
      <div className="summary">
        <span>
          avg <b>{Math.round(avg((m) => m.p))}g</b> protein
        </span>
        <span>
          <b>{Math.round(avg((m) => m.c))}g</b> carbs
        </span>
        <span>
          <b>{Math.round(avg((m) => m.cal))}</b> cal
        </span>
        <span>
          <b>{totalItems}</b> items
        </span>
        <button className="linkbtn" onClick={regenerate}>
          Regenerate week
        </button>
        <button className="linkbtn" onClick={() => setShowTravel(true)}>
          {totalAway ? `Travel · ${totalAway} meals away` : "Add travel"}
        </button>
      </div>

      {totalAway > 0 && (
        <div className="travelbar">
          <div>
            <div className="share-lab">
              Away for {totalAway} meals across {daysAway} days
            </div>
            <div className="share-sub">
              The week was built around this trip — leftovers only chain from meals that actually get cooked, and
              nothing is scheduled to sit in the fridge past three days.
              {famCooks
                ? " The family still eats from the plan, so those dinners are still cooked and shopped for."
                : " Nothing is cooked on those nights."}
            </div>
          </div>
          <button
            className="linkbtn"
            onClick={() => {
              setAway({});
              rebuildForTravel();
            }}
          >
            Clear travel
          </button>
        </div>
      )}

      {planStale && (
        <div className="stalebar">
          <div>
            <div className="share-lab">Plan doesn't match your travel</div>
            <div className="share-sub">
              You changed which meals you're away for after this plan was built. Leftover chains and batch sizes were
              worked out for a different week.
            </div>
          </div>
          <button className="btn-accept" onClick={rebuildForTravel}>
            Rebuild around travel
          </button>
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
            <button className="btn-accept" onClick={acceptPlan}>
              Accept plan
            </button>
          </div>
        </div>
      ) : (
        <div className="acceptbar" data-live="1">
          <div>
            <div className="share-lab">
              Week of {shortDate(weekStart)} — {shortDate(addDays(weekStart, 6))}
            </div>
            <div className="share-sub">
              {adherence!.marked === 0
                ? "Dated and live. Everything stays editable — swap a dish or reroll a day whenever the week moves."
                : `${adherence!.on} of ${adherence!.marked} days on plan. Optional — the plan works without it.`}
            </div>
          </div>
          <button className="linkbtn" onClick={startNewWeek}>
            Finish &amp; start next week
          </button>
        </div>
      )}

      <div className="weighbox">
        <div className="weigh-l">
          <div className="share-lab">Weekly weigh-in</div>
          <div className="share-sub">
            {trend.need > 0
              ? `${trend.rows.length} logged. ${trend.need} more and this starts correcting your ${calTarget} calorie target — three weeks of the scale beats any formula.`
              : trend.advice!.why}
          </div>
          {trend.advice && trend.advice.dir !== 0 && (
            <button className="btn-accept wbtn" onClick={() => setCalTarget((c) => c + trend.advice!.dir)}>
              {trend.advice.dir > 0 ? "Raise" : "Lower"} target to {calTarget + trend.advice.dir}
            </button>
          )}
        </div>
        <div className="acceptctl">
          <input
            className="datein wnum"
            type="number"
            inputMode="decimal"
            placeholder="lbs"
            value={wIn}
            onChange={(e) => setWIn(e.target.value)}
          />
          <button className="btn-accept" onClick={logWeight}>
            Log
          </button>
        </div>
      </div>

      {history.length > 0 && (
        <div className="rotation">
          <div className="rot-head">
            <span className="share-lab">Rotation</span>
            <button className="linkbtn" onClick={clearHistory}>
              Clear history
            </button>
          </div>
          <div className="share-sub">
            {history.length} past {history.length === 1 ? "week" : "weeks"} on file ·{" "}
            {Object.keys(lastSeen).length} of {RECIPES.length} dishes used ·{" "}
            {RECIPES.length - Object.keys(lastSeen).length} still untouched. New weeks pull from the least recently
            cooked first.
          </div>
          <div className="rotstrip">
            {RECIPES.map((r) => {
              const ago = lastSeen[r.id];
              return (
                <span
                  key={r.id}
                  className="rotdot"
                  data-fresh={ago === undefined ? 1 : 0}
                  data-recent={ago === 1 ? 1 : 0}
                  title={ago === undefined ? `${r.name} — not yet cooked` : `${r.name} — ${ago} week${ago > 1 ? "s" : ""} ago`}
                />
              );
            })}
          </div>
        </div>
      )}

      <div className="sharebox">
        <div>
          <div className="share-lab">Your share of every batch</div>
          <div className="share-sub">
            Batch sizes derive from this. Cooking {fmt(week.reduce((s, _, i) => s + svOf(i), 0))} servings total,{" "}
            {fmt(mine.reduce((a, b) => a + b, 0))} of them yours.
          </div>
        </div>
        <div className="stepper">
          <button onClick={() => setShare((v) => Math.max(0.2, Math.round((v - 0.05) * 100) / 100))} aria-label="Smaller share">
            −
          </button>
          <span>{Math.round(share * 100)}%</span>
          <button onClick={() => setShare((v) => Math.min(0.95, Math.round((v + 0.05) * 100) / 100))} aria-label="Bigger share">
            +
          </button>
        </div>
      </div>

      {week.map((d, di) => {
        const m = dayMacros(d, app.away, di);
        const r = rec(d.dinner.id);
        const isOpen = openDay === d.day;
        return (
          <div className="day" key={d.day} data-open={isOpen ? 1 : 0}>
            <div className="day-head" onClick={() => setOpenDay(isOpen ? null : d.day)}>
              <div className="dayname">
                {d.day}
                {weekStart && <span className="daydate">{shortDate(dateOf(di)!)}</span>}
              </div>
              <div className="day-sum">
                {r ? (
                  <>
                    <b>{r.name}</b>
                    {d.dinner.sides.length > 0 && ` with ${d.dinner.sides.map((x) => side(x)?.n.toLowerCase()).join(" and ")}`}
                  </>
                ) : (
                  <span className="nocook">No cooking — you're away and the family isn't following the plan</span>
                )}
                <div className="day-fb">
                  11am · {fbLabel(d)}
                  {stale[di] && <span className="stalewarn"> ⚠ {stale[di]}</span>}
                </div>
              </div>
              <div className="pills">
                {mealsAway(app.away, di) > 0 && (
                  <span className="pill pill-away">{mealsAway(app.away, di) === 3 ? "away" : `${mealsAway(app.away, di)} away`}</span>
                )}
                <span className={m.c > CARB_CEILING ? "pill pill-bad" : "pill pill-c"}>{Math.round(m.c)}c</span>
                <span className={m.p < PROTEIN_TARGET * 0.92 ? "pill pill-bad" : "pill pill-p"}>{Math.round(m.p)}p</span>
                <span className="pill">{Math.round(m.cal)}</span>
              </div>
            </div>

            {isOpen && (
              <div className="day-body">
                <div className="slot">
                  <div className="slot-k">
                    <span className="slot-t">11am — break the fast</span>
                    <span>
                      {Math.round(fbMacros(d.fb, d.pfb).p)}g p · {Math.round(fbMacros(d.fb, d.pfb).c)}g c
                    </span>
                  </div>
                  <div className="row">
                    <select
                      className="sel"
                      style={{ flex: 1, minWidth: 170 }}
                      value={JSON.stringify(d.fb)}
                      onChange={(e) => upd(d.day, (x) => ({ ...x, fb: JSON.parse(e.target.value) }))}
                    >
                      {priorFor(di).map((id) => (
                        <option key={id} value={JSON.stringify({ k: "left", id })}>
                          {rec(id)!.name} — leftovers
                        </option>
                      ))}
                      {FASTBREAKS.map((f) => (
                        <option key={f.id} value={JSON.stringify({ k: "fb", id: f.id })}>
                          {f.n}
                        </option>
                      ))}
                      <option value={JSON.stringify({ k: "rec", id: "shakshuka" })}>Shakshuka — cook fresh</option>
                    </select>
                    <div className="stepper">
                      <button onClick={() => setPfb(d.day, -0.25)} aria-label="Smaller">
                        −
                      </button>
                      <span>{d.pfb || 1}× plate</span>
                      <button onClick={() => setPfb(d.day, 0.25)} aria-label="Bigger">
                        +
                      </button>
                    </div>
                  </div>
                </div>

                <div className="slot">
                  <div className="slot-k">
                    <span className="slot-t">2:30pm — snack</span>
                    <span>{snk(d.snack) ? `${snk(d.snack)!.m.p}g p · ${snk(d.snack)!.m.c}g c` : ""}</span>
                  </div>
                  <select className="sel" value={d.snack} onChange={(e) => upd(d.day, (x) => ({ ...x, snack: e.target.value }))}>
                    {SNACKS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.n} — {s.m.p}g protein
                      </option>
                    ))}
                  </select>
                </div>

                <div className="slot">
                  <div className="slot-k">
                    <span className="slot-t">6pm — dinner</span>
                    <span>{r ? `${Math.round(plateMacros(d.dinner).p)}g p · ${Math.round(plateMacros(d.dinner).c)}g c` : "away"}</span>
                  </div>
                  {!r && (
                    <div className="nocookbox">
                      Nothing is scheduled, cooked, or shopped for this night. Turn on “family still cooks” in Travel if
                      they should eat from the plan.
                    </div>
                  )}
                  {r && (
                    <>
                      <div className="row">
                        <select
                          className="sel"
                          style={{ flex: 1, minWidth: 170 }}
                          value={d.dinner.id!}
                          onChange={(e) => setDinner(d.day, e.target.value)}
                        >
                          {RECIPES.map((x) => (
                            <option key={x.id} value={x.id}>
                              {x.name} — {x.time}
                            </option>
                          ))}
                        </select>
                        <div className="stepper">
                          <button onClick={() => setP(d.day, -0.25)} aria-label="Smaller">
                            −
                          </button>
                          <span>{d.dinner.p || 1}× plate</span>
                          <button onClick={() => setP(d.day, 0.25)} aria-label="Bigger">
                            +
                          </button>
                        </div>
                        <div className="stepper">
                          <button onClick={() => setSv(d.day, -1, svOf(di))} aria-label="Cook less">
                            −
                          </button>
                          <span>cook {svOf(di)}</span>
                          <button onClick={() => setSv(d.day, 1, svOf(di))} aria-label="Cook more">
                            +
                          </button>
                        </div>
                      </div>
                      <div className="sublab" style={{ color: "var(--herb)" }}>
                        You eat {fmt(mine[di])} of {svOf(di)} · {fmt(Math.max(0, svOf(di) - mine[di]))} for the family
                        {d.dinner.svLock !== undefined && (
                          <>
                            {" "}
                            ·{" "}
                            <button className="linkbtn" style={{ fontSize: 10 }} onClick={() => clearSv(d.day)}>
                              back to auto
                            </button>
                          </>
                        )}
                      </div>

                      <div className="sublab">Sides</div>
                      <div className="chips">
                        {SIDES.map((s) => (
                          <button
                            key={s.id}
                            className="chip"
                            data-on={d.dinner.sides.includes(s.id) ? 1 : 0}
                            onClick={() => toggle(d.day, "sides", s.id)}
                          >
                            {s.n}
                            <span className="chip-c">{s.m.c}g</span>
                          </button>
                        ))}
                      </div>
                      <div className="sublab">Add-ons</div>
                      <div className="chips">
                        {ADDONS.map((a) => (
                          <button
                            key={a.id}
                            className="chip"
                            data-kind="add"
                            data-on={d.dinner.addons.includes(a.id) ? 1 : 0}
                            onClick={() => toggle(d.day, "addons", a.id)}
                          >
                            {a.n}
                            <span className="chip-c">{a.m.c}g</span>
                          </button>
                        ))}
                      </div>
                      <div className="sublab">
                        For the family <span className="lc">— bought, not counted against you</span>
                      </div>
                      <div className="chips">
                        {FAMILY.map((f) => (
                          <button
                            key={f.id}
                            className="chip"
                            data-kind="fam"
                            data-on={(d.dinner.family || []).includes(f.id) ? 1 : 0}
                            onClick={() => toggle(d.day, "family", f.id)}
                          >
                            {f.n}
                          </button>
                        ))}
                      </div>
                      <div className="dayacts">
                        <button
                          className="peek"
                          onClick={() => {
                            setDayTab(d.day);
                            setView("day");
                          }}
                        >
                          Open {d.day} →
                        </button>
                        <button className="peek" onClick={() => rerollDay(di)}>
                          Reroll this day ↻
                        </button>
                      </div>
                    </>
                  )}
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
  );
}
