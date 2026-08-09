import { Fragment } from "react";
import type { AppState } from "../../state/useAppState";
import { RECIPES } from "../../data/recipes";
import { SIDES } from "../../data/sides";
import { ADDONS } from "../../data/addons";
import { SNACKS } from "../../data/snacks";
import { FASTBREAKS } from "../../data/fastbreaks";

export function LibraryModal({ app }: { app: AppState }) {
  const { setShowLib, setSheet } = app;
  const sections = [
    ["Sides", SIDES],
    ["Add-ons", ADDONS],
    ["Snacks", SNACKS],
    ["Fast-breaks", FASTBREAKS],
  ] as const;

  return (
    <div className="sheet-wrap" onClick={() => setShowLib(false)}>
      <div className="sheet libmodal" onClick={(e) => e.stopPropagation()}>
        <button className="sheet-close" onClick={() => setShowLib(false)} aria-label="Close library">
          ✕
        </button>
        <div className="eyebrow">The database</div>
        <h2 className="sheet-title">Library</h2>
        <p className="sheet-sub">Everything the planner draws from. Tap a dinner for the full recipe.</p>
        <>
          <div className="list-head">
            <span className="list-aisle">Dinners</span>
            <span className="list-ct">{RECIPES.length}</span>
          </div>
          <div className="grid">
            {RECIPES.map((r) => (
              <button key={r.id} className="card" onClick={() => setSheet(r.id)}>
                <div className="eyebrow">
                  {r.cuisine}
                  {r.mine && <span className="tag-mine">yours</span>}
                </div>
                <h3>{r.name}</h3>
                <p className="card-sub">{r.sub}</p>
                <div className="card-foot">
                  <span>
                    <b>{r.m.p}g</b> pro
                  </span>
                  <span>
                    <b>{r.m.c}g</b> carb
                  </span>
                  <span>{r.time}</span>
                </div>
              </button>
            ))}
          </div>
          {sections.map(([label, arr]) => (
            <Fragment key={label}>
              <div className="list-head">
                <span className="list-aisle">{label}</span>
                <span className="list-ct">{arr.length}</span>
              </div>
              <div style={{ marginTop: 14 }}>
                {arr.map((x) => (
                  <div className="simple" key={x.id}>
                    <div className="simple-t">{x.n}</div>
                    <div className="simple-m">
                      {"s" in x && x.s ? `${x.s} · ` : ""}
                      {x.m.p}g protein · {x.m.c}g net carbs · {x.m.cal} cal
                    </div>
                    {"how" in x && x.how && <div className="simple-h">{x.how}</div>}
                  </div>
                ))}
              </div>
            </Fragment>
          ))}
          <div style={{ height: 40 }} />
        </>
      </div>
    </div>
  );
}
