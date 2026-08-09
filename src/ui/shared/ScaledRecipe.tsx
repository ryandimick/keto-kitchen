import { AISLES } from "../../domain/targets";
import { fmt } from "../../domain/units";
import { normalize, pretty } from "../../domain/normalize";
import type { Recipe } from "../../types";

/** A recipe rendered at the quantity actually being cooked that day. */
export function ScaledRecipe({ r, sv }: { r: Recipe; sv: number }) {
  const k = sv / r.servings;
  return (
    <div className="cookcard">
      <div className="cook-head">
        <div>
          <div className="eyebrow">
            {r.cuisine}
            {r.mine && <span className="tag-mine">yours</span>}
          </div>
          <h3 className="cook-title">{r.name}</h3>
          <div className="cook-meta">
            {r.time} · {r.active}
            {k !== 1 && <span className="scaled"> · scaled {k > 1 ? `${fmt(k)}×` : `to ${fmt(k * 100)}%`}</span>}
          </div>
        </div>
        <div className="cook-sv">
          <span>{fmt(sv)}</span>servings
        </div>
      </div>

      <div className="cook-cols">
        <div className="cook-ing">
          <div className="batch-lab">Ingredients</div>
          {AISLES.filter((a) => r.ing.some((i) => i.a === a)).map((aisle) => (
            <div className="ing-group" key={aisle}>
              <div className="ing-aisle">{aisle}</div>
              {r.ing
                .filter((i) => i.a === aisle)
                .map((i, x) => {
                  const nz = normalize({ ...i, q: i.q * k });
                  const [q, u, nm] = pretty(nz.qty, nz.unit, nz.dim, nz.name);
                  return (
                    <div className="ing-row" key={x}>
                      <span className="ing-q">
                        {fmt(q)} {u}
                      </span>
                      <span>{nm}</span>
                    </div>
                  );
                })}
            </div>
          ))}
        </div>
        <div className="cook-steps">
          <div className="batch-lab">Method</div>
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
    </div>
  );
}
