import type { AppState } from "../../state/useAppState";
import type { Slot } from "../../types";
import { SLOTS, SLOT_LABEL, mealIndex, awaySet } from "../../domain/travel";
import { shortDate } from "../../domain/dates";

export function TravelModal({ app }: { app: AppState }) {
  const { setShowTravel, trip, setTrip, week, weekStart, dateOf, famCooks, setFamCooks, applyTrip, totalAway, setAway, rebuildForTravel } = app;

  return (
    <div className="sheet-wrap" onClick={() => setShowTravel(false)}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <button className="sheet-close" onClick={() => setShowTravel(false)} aria-label="Close">
          ✕
        </button>
        <div className="eyebrow">Plan</div>
        <h2 className="sheet-title">Travel</h2>
        <p className="sheet-sub">
          Trips rarely start at midnight. Pick the first meal you'll miss and the last — you might be home for lunch and
          gone by dinner the same day.
        </p>

        <h3 className="sec-h">Away from</h3>
        <div className="row">
          <select className="sel" style={{ flex: 1 }} value={trip.fromDay} onChange={(e) => setTrip((t) => ({ ...t, fromDay: +e.target.value }))}>
            {week.map((d, i) => (
              <option key={d.day} value={i}>
                {d.day}
                {weekStart ? ` ${shortDate(dateOf(i)!)}` : ""}
              </option>
            ))}
          </select>
          <select className="sel" style={{ flex: 1 }} value={trip.fromSlot} onChange={(e) => setTrip((t) => ({ ...t, fromSlot: e.target.value as Slot }))}>
            {SLOTS.map((sl) => (
              <option key={sl} value={sl}>
                {SLOT_LABEL[sl]}
              </option>
            ))}
          </select>
        </div>

        <h3 className="sec-h">Back after</h3>
        <div className="row">
          <select className="sel" style={{ flex: 1 }} value={trip.toDay} onChange={(e) => setTrip((t) => ({ ...t, toDay: +e.target.value }))}>
            {week.map((d, i) => (
              <option key={d.day} value={i}>
                {d.day}
                {weekStart ? ` ${shortDate(dateOf(i)!)}` : ""}
              </option>
            ))}
          </select>
          <select className="sel" style={{ flex: 1 }} value={trip.toSlot} onChange={(e) => setTrip((t) => ({ ...t, toSlot: e.target.value as Slot }))}>
            {SLOTS.map((sl) => (
              <option key={sl} value={sl}>
                {SLOT_LABEL[sl]}
              </option>
            ))}
          </select>
        </div>

        <div className="tripcount">
          {(() => {
            const n = Object.keys(awaySet(trip.fromDay, trip.fromSlot, trip.toDay, trip.toSlot)).length;
            if (!n) return "That range runs backwards — the return meal has to come after the departure.";
            const back = mealIndex(trip.toDay, trip.toSlot) + 1;
            const bd = Math.floor(back / 3),
              bs = SLOTS[back % 3];
            return `${n} meals away. First meal back: ${bd < 7 ? `${week[bd].day} ${SLOT_LABEL[bs]}` : "next week"}.`;
          })()}
        </div>

        <label className="famtoggle">
          <input type="checkbox" checked={famCooks} onChange={(e) => setFamCooks(e.target.checked)} />
          <span>
            <b>Family still cooks from the plan while I'm away</b>
            <em>
              On: those dinners stay on the shopping list, sized for them alone. Off: nothing is cooked or bought for
              those nights.
            </em>
          </span>
        </label>

        <button className="btn-accept tripbtn" onClick={applyTrip}>
          Apply &amp; rebuild the week
        </button>
        {totalAway > 0 && (
          <button
            className="linkbtn tripclear"
            onClick={() => {
              setAway({});
              rebuildForTravel();
              setShowTravel(false);
            }}
          >
            Clear all travel
          </button>
        )}
      </div>
    </div>
  );
}
