import type { AppState } from "../../state/useAppState";
import { AISLES } from "../../domain/targets";
import { Row } from "../shared/Row";

export function ShoppingView({ app }: { app: AppState }) {
  const { doneItems, totalItems, setShowPantry, setChecked, aisleItems, shopping, showOnHand, setShowOnHand, checked } = app;

  return (
    <>
      <div className="summary">
        <span>
          <b>{doneItems}</b> of <b>{totalItems}</b> picked up
        </span>
        <button className="linkbtn" onClick={() => setShowPantry(true)}>
          Pantry audit
        </button>
        <button className="linkbtn" onClick={() => setChecked({})}>
          Clear checks
        </button>
      </div>

      {AISLES.filter((a) => aisleItems[a]).map((aisle) => (
        <section key={aisle}>
          <div className="list-head">
            <span className="list-aisle">{aisle}</span>
            <span className="list-ct">{aisleItems[aisle]!.length}</span>
          </div>
          {aisleItems[aisle]!.map((i) => (
            <Row key={i.key} i={i} on={checked[i.key]} onClick={() => setChecked((c) => ({ ...c, [i.key]: !c[i.key] }))} />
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
            Staples this week uses in unusual quantity. Check the jar before you go rather than finding out mid-cook.
          </div>
          {shopping.verify.map((i) => (
            <Row key={i.key} i={i} on={checked[i.key]} onClick={() => setChecked((c) => ({ ...c, [i.key]: !c[i.key] }))} />
          ))}
        </section>
      )}

      {shopping.onhand.length > 0 && (
        <section>
          <div className="list-head onhand-head" onClick={() => setShowOnHand((v) => !v)}>
            <span className="list-aisle">Assumed on hand</span>
            <span className="list-ct">
              {shopping.onhand.length} · {showOnHand ? "hide" : "show"}
            </span>
          </div>
          {showOnHand && (
            <>
              <div className="verify-note">Pinches and teaspoons out of jars you already own. Nothing to buy.</div>
              {shopping.onhand.map((i) => (
                <Row key={i.key} i={i} muted />
              ))}
            </>
          )}
        </section>
      )}
      <div style={{ height: 40 }} />
    </>
  );
}
