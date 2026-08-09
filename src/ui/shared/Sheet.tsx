import { AISLES } from "../../domain/targets";
import { fmt } from "../../domain/units";
import type { Recipe } from "../../types";

export function Sheet({ r, onClose }: { r: Recipe; onClose: () => void }) {
  return (
    <div className="sheet-wrap" style={{ zIndex: 70 }} onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <button className="sheet-close" onClick={onClose} aria-label="Close">
          ✕
        </button>
        <div className="eyebrow">
          {r.cuisine}
          {r.mine && <span className="tag-mine">yours</span>}
        </div>
        <h2 className="sheet-title">{r.name}</h2>
        <p className="sheet-sub">{r.sub}</p>
        <div className="macro-strip">
          <div className="macro">
            <span className="macro-n">{r.m.p}g</span>
            <span className="macro-l">protein</span>
          </div>
          <div className="macro">
            <span className="macro-n macro-carb">{r.m.c}g</span>
            <span className="macro-l">net carbs</span>
          </div>
          <div className="macro">
            <span className="macro-n">{r.m.f}g</span>
            <span className="macro-l">fat</span>
          </div>
          <div className="macro">
            <span className="macro-n">{r.m.cal}</span>
            <span className="macro-l">cal</span>
          </div>
          <div className="macro">
            <span className="macro-n">{r.servings}</span>
            <span className="macro-l">servings</span>
          </div>
        </div>
        <div className="sheet-meta">
          {r.time}
          <span className="dot">·</span>
          {r.active}
        </div>
        <h3 className="sec-h">Ingredients</h3>
        {AISLES.filter((a) => r.ing.some((i) => i.a === a)).map((aisle) => (
          <div className="ing-group" key={aisle}>
            <div className="ing-aisle">{aisle}</div>
            {r.ing
              .filter((i) => i.a === aisle)
              .map((i, x) => (
                <div className="ing-row" key={x}>
                  <span className="ing-q">
                    {fmt(i.q)} {i.u}
                  </span>
                  <span>{i.n}</span>
                </div>
              ))}
          </div>
        ))}
        <h3 className="sec-h">Method</h3>
        <ol className="steps">
          {r.steps.map((s, i) => (
            <li key={i}>
              <span className="step-n">{i + 1}</span>
              <span className="step-t">{s}</span>
            </li>
          ))}
        </ol>
        <div className="note">
          <div className="note-h">Worth knowing</div>
          <p>{r.notes}</p>
        </div>
        <div className="note note-alt">
          <div className="note-h">Next day</div>
          <p>{r.leftover}</p>
        </div>
      </div>
    </div>
  );
}
