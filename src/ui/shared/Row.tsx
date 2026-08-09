import { fmt } from "../../domain/units";
import { pretty } from "../../domain/normalize";
import type { ShoppingItem } from "../../domain/shopping";

export function Row({ i, on, onClick, muted }: { i: ShoppingItem; on?: boolean; onClick?: () => void; muted?: boolean }) {
  const [q, u, nm] = pretty(i.q, i.unit, i.dim, i.name);
  return (
    <div className="item" data-on={on ? 1 : 0} data-muted={muted ? 1 : 0} onClick={onClick}>
      {!muted && (
        <span className="box" data-on={on ? 1 : 0}>
          ✓
        </span>
      )}
      <span className="item-q">
        {fmt(q)} {u}
      </span>
      <span className="item-n">
        {nm}
        {i.preps.size > 0 && <span className="item-prep"> — {[...i.preps].join(", ")}</span>}
      </span>
    </div>
  );
}
