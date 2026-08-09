import type { AppState } from "../../state/useAppState";
import { fmt } from "../../domain/units";
import { pretty } from "../../domain/normalize";
import { STAPLE_CANDIDATES, needsCheck, defaultPantry } from "../../domain/pantry";

export function PantryModal({ app }: { app: AppState }) {
  const { setShowPantry, setPantry, pantry, usage } = app;

  return (
    <div className="sheet-wrap" onClick={() => setShowPantry(false)}>
      <div className="sheet libmodal" onClick={(e) => e.stopPropagation()}>
        <button className="sheet-close" onClick={() => setShowPantry(false)} aria-label="Close">
          ✕
        </button>
        <div className="eyebrow">Shopping</div>
        <h2 className="sheet-title">Pantry audit</h2>
        <p className="sheet-sub">
          Checked items are assumed on hand and stay off the weekly list. They resurface under Verify supply only when a
          week burns through an unusual amount — 3 tbsp of a spice, a cup of a bulk liquid, or a whole jar.
        </p>

        <div className="audit-acts">
          <button className="linkbtn" onClick={() => setPantry(Object.fromEntries(STAPLE_CANDIDATES.map((c) => [c.name, true])))}>
            Check all
          </button>
          <button className="linkbtn" onClick={() => setPantry(Object.fromEntries(STAPLE_CANDIDATES.map((c) => [c.name, false])))}>
            Uncheck all
          </button>
          <button className="linkbtn" onClick={() => setPantry(defaultPantry())}>
            Reset to defaults
          </button>
          <span className="audit-ct">
            {Object.values(pantry).filter(Boolean).length} of {STAPLE_CANDIDATES.length} on hand
          </span>
        </div>

        {["Spices", "Pantry"].map((aisle) => (
          <section key={aisle}>
            <div className="list-head">
              <span className="list-aisle">{aisle}</span>
              <span className="list-ct">{STAPLE_CANDIDATES.filter((c) => c.aisle === aisle).length}</span>
            </div>
            {STAPLE_CANDIDATES.filter((c) => c.aisle === aisle).map((c) => {
              const u = usage[c.name];
              const heavy = u && needsCheck(u);
              return (
                <div
                  key={c.name}
                  className="item"
                  data-on={pantry[c.name] ? 1 : 0}
                  onClick={() => setPantry((v) => ({ ...v, [c.name]: !v[c.name] }))}
                >
                  <span className="box" data-on={pantry[c.name] ? 1 : 0}>
                    ✓
                  </span>
                  <span className="item-n">{c.name}</span>
                  <span className="audit-use" data-heavy={heavy ? 1 : 0}>
                    {u
                      ? (() => {
                          const [q, un] = pretty(u.q, u.unit, u.dim, u.name);
                          return `${fmt(q)} ${un}`;
                        })()
                      : "—"}
                  </span>
                </div>
              );
            })}
          </section>
        ))}
        <div style={{ height: 20 }} />
      </div>
    </div>
  );
}
