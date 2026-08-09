import { useAppState } from "../state/useAppState";
import { CARB_CEILING, PROTEIN_TARGET } from "../domain/targets";
import { rec } from "../domain/macros";
import { RECIPES } from "../data/recipes";
import { SIDES } from "../data/sides";
import { ADDONS } from "../data/addons";
import { SNACKS } from "../data/snacks";
import { FASTBREAKS } from "../data/fastbreaks";
import { PlanView } from "./Plan/PlanView";
import { TravelModal } from "./Plan/TravelModal";
import { DayView } from "./Day/DayView";
import { ShoppingView } from "./Shopping/ShoppingView";
import { PantryModal } from "./Shopping/PantryModal";
import { LibraryModal } from "./Library/LibraryModal";
import { Sheet } from "./shared/Sheet";

const LIBRARY_COUNT = RECIPES.length + SIDES.length + ADDONS.length + SNACKS.length + FASTBREAKS.length;

export default function App() {
  const app = useAppState();
  const { view, setView, calTarget, setShowLib, note, totalItems, exportData, importData, sheet, setSheet, showLib, showTravel, showPantry } = app;

  return (
    <div className="app">
      <header className="mast">
        <div className="mast-top">
          <h1>
            Keto<em>·</em>Kitchen
          </h1>
          <div className="mast-right">
            <div className="mast-note">
              {CARB_CEILING}g ceiling · {PROTEIN_TARGET}g floor · {calTarget} cal
            </div>
            <button className="libbtn" onClick={exportData} title="Download all your data as a JSON backup">
              Export
            </button>
            <button className="libbtn" onClick={importData} title="Restore your data from a JSON backup">
              Import
            </button>
            <button className="libbtn" onClick={() => setShowLib(true)}>
              Library<span className="libct">{LIBRARY_COUNT}</span>
            </button>
          </div>
        </div>
        <nav className="tabs">
          <button className="tab" data-on={view === "plan" ? 1 : 0} onClick={() => setView("plan")}>
            Plan
          </button>
          <button className="tab" data-on={view === "day" ? 1 : 0} onClick={() => setView("day")}>
            My day
          </button>
          <button className="tab" data-on={view === "list" ? 1 : 0} onClick={() => setView("list")}>
            Shopping<span className="tab-ct">{totalItems}</span>
          </button>
        </nav>
      </header>

      <main className="wrap">
        {note && <div className="warn">{note}</div>}
        {view === "plan" && <PlanView app={app} />}
        {view === "day" && <DayView app={app} />}
        {view === "list" && <ShoppingView app={app} />}
      </main>

      {showLib && <LibraryModal app={app} />}
      {showTravel && <TravelModal app={app} />}
      {showPantry && <PantryModal app={app} />}
      {sheet && <Sheet r={rec(sheet)!} onClose={() => setSheet(null)} />}
    </div>
  );
}
