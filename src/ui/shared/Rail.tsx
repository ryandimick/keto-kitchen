export function Rail({ val, max, label, ceiling }: { val: number; max: number; label: string; ceiling?: boolean }) {
  const pct = Math.min(100, (val / max) * 100);
  const bad = ceiling ? val > max : val < max * 0.9;
  return (
    <div className="rail">
      <div className="rail-lab">{label}</div>
      <div className="rail-track">
        <div className={bad ? "rail-fill rail-warn" : "rail-fill"} style={{ width: `${pct}%` }} />
      </div>
      <div className="rail-num">
        {Math.round(val)}
        <span className="rail-den">/{max}</span>
      </div>
    </div>
  );
}
