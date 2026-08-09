import { useState, useEffect, useMemo, useRef } from "react";
import type { Week, Away, Slot, Macros, Dinner } from "../types";
import { CAL_TARGET, DEFAULT_SHARE } from "../domain/targets";
import { generateWeek, regenerateDay, defaultPlate } from "../domain/generate";
import { mealKey, mealsAway, awaySet, dayMacros } from "../domain/travel";
import { mineByDay, svOf as svOfDomain, usesByDay, staleWarnings } from "../domain/batch";
import { shoppingList } from "../domain/shopping";
import { defaultPantry } from "../domain/pantry";
import { todayISO, comingSunday, addDays, parseISO } from "../domain/dates";
import { rec, fbrk } from "../domain/macros";
import { loadRaw, saveRaw } from "./storage";

export type View = "plan" | "day" | "list";
export interface Trip {
  fromDay: number;
  fromSlot: Slot;
  toDay: number;
  toSlot: Slot;
}
export interface HistoryEntry {
  ts: number;
  start?: string | null;
  ids: string[];
}
export type DayLog = { day?: "on" | "off"; cooked?: boolean };

/** Signature of the travel state a plan was built for — drives the rebuild prompt. */
const signature = (a: Away, fc: boolean): string => JSON.stringify(Object.keys(a).sort()) + "|" + fc;

const seenFrom = (entries: HistoryEntry[]): Record<string, number> => {
  const seen: Record<string, number> = {};
  entries.forEach((h, i) => {
    const ago = entries.length - i;
    h.ids.forEach((id) => {
      if (seen[id] === undefined || ago < seen[id]) seen[id] = ago;
    });
  });
  return seen;
};

const dinnerIds = (week: Week): string[] => week.map((d) => d.dinner.id).filter((x): x is string => !!x);

export function useAppState() {
  const [view, setView] = useState<View>("plan");
  const [seed, setSeed] = useState(7);
  const [week, setWeek] = useState<Week>(() => generateWeek(7));
  const [share, setShare] = useState(DEFAULT_SHARE);
  const [openDay, setOpenDay] = useState<string | null>("Sun");
  const [dayTab, setDayTab] = useState("Sun");
  const [sheet, setSheet] = useState<string | null>(null);
  const [showLib, setShowLib] = useState(false);
  const [showPantry, setShowPantry] = useState(false);
  const [showOnHand, setShowOnHand] = useState(false);
  const [pantry, setPantry] = useState<Record<string, boolean>>(defaultPantry);
  const [away, setAway] = useState<Away>({});
  const [famCooks, setFamCooks] = useState(true);
  const [showTravel, setShowTravel] = useState(false);
  const [trip, setTrip] = useState<Trip>({ fromDay: 2, fromSlot: "dinner", toDay: 4, toSlot: "dinner" });
  const [builtFor, setBuiltFor] = useState(() => signature({}, true));
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [weekStart, setWeekStart] = useState<string | null>(null);
  const [startPick, setStartPick] = useState(comingSunday());
  const [log, setLog] = useState<Record<string, DayLog>>({});
  const [weights, setWeights] = useState<Record<string, number>>({});
  const [wIn, setWIn] = useState("");
  const [calTarget, setCalTarget] = useState(CAL_TARGET);
  const [loaded, setLoaded] = useState(false);
  const [note, setNote] = useState("");

  /* ---- persistence: one blob, one source of truth for load/save/export ---- */
  const snapshot = () => ({ week, checked, share, seed, history, weekStart, log, weights, calTarget, pantry, away, famCooks, builtFor });

  const applyState = (d: Partial<ReturnType<typeof snapshot>>) => {
    if (d.week) setWeek(d.week);
    if (d.share) setShare(d.share);
    if (d.seed) setSeed(d.seed);
    setHistory(d.history || []);
    setWeekStart(d.weekStart || null);
    setLog(d.log || {});
    setWeights(d.weights || {});
    if (d.calTarget) setCalTarget(d.calTarget);
    if (d.pantry) setPantry({ ...defaultPantry(), ...d.pantry });
    setAway(d.away || {});
    if (d.famCooks !== undefined) setFamCooks(d.famCooks);
    if (d.builtFor) setBuiltFor(d.builtFor);
    setChecked(d.checked || {});
  };

  useEffect(() => {
    const raw = loadRaw();
    if (raw) {
      try {
        applyState(JSON.parse(raw));
      } catch {
        /* first run / corrupt */
      }
    }
    setLoaded(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Debounced save (~2s) with a flush on unmount / tab close, so a chip toggle
  // doesn't fire a write per keystroke once this is talking to a network.
  const snapRef = useRef(snapshot());
  snapRef.current = snapshot();
  useEffect(() => {
    if (!loaded) return;
    const t = setTimeout(() => {
      if (!saveRaw(JSON.stringify(snapRef.current))) setNote("Couldn't save. Changes hold until you close the tab.");
    }, 2000);
    return () => clearTimeout(t);
  }, [week, checked, share, seed, history, weekStart, log, weights, calTarget, pantry, away, famCooks, builtFor, loaded]);
  useEffect(() => {
    const flush = () => saveRaw(JSON.stringify(snapRef.current));
    window.addEventListener("beforeunload", flush);
    return () => {
      window.removeEventListener("beforeunload", flush);
      flush();
    };
  }, []);

  /* ---- export / import (Phase 0, carried forward) ---- */
  const exportData = () => {
    const filename = `keto-kitchen-${todayISO()}.json`;
    const payload = { app: "keto-kitchen", schema: 3, exportedAt: new Date().toISOString(), data: snapshot() };
    const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setNote(`Exported ${filename}. Keep it somewhere safe.`);
  };

  const importData = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "application/json,.json";
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        let parsed: unknown;
        try {
          parsed = JSON.parse(String(reader.result));
        } catch {
          setNote("Couldn't read that file — it isn't valid JSON.");
          return;
        }
        const d = (parsed && typeof parsed === "object" && "data" in parsed ? (parsed as { data: unknown }).data : parsed) as ReturnType<typeof snapshot>;
        if (!d || typeof d !== "object" || !Array.isArray(d.week)) {
          setNote("That file doesn't look like a Keto Kitchen backup.");
          return;
        }
        if (!window.confirm("Replace your current plan, pantry, weigh-ins and history with this backup? This overwrites the week you have now.")) return;
        applyState(d);
        setNote("Backup restored.");
      };
      reader.readAsText(file);
    };
    input.click();
  };

  /* ---- rotation / regenerate ---- */
  const lastSeen = useMemo(() => seenFrom(history), [history]);
  const clearHistory = () => setHistory([]);
  const planStale = builtFor !== signature(away, famCooks);

  const regenerate = () => {
    const archived = [...history, { ts: Date.now(), ids: dinnerIds(week) }].slice(-12);
    const s = Math.floor(Math.random() * 1e6);
    setHistory(archived);
    setSeed(s);
    setWeek(generateWeek(s, seenFrom(archived), calTarget, away, famCooks));
    setBuiltFor(signature(away, famCooks));
    setChecked({});
  };

  /* ---- accepting / cycling weeks ---- */
  const dateOf = (i: number): string | null => (weekStart ? addDays(weekStart, i) : null);
  const acceptPlan = () => {
    setWeekStart(startPick);
    setLog({});
    setDayTab(week.find((_, i) => addDays(startPick, i) === todayISO())?.day || "Sun");
  };
  const startNewWeek = () => {
    const archived = [...history, { ts: Date.now(), start: weekStart, ids: dinnerIds(week) }].slice(-12);
    const sd = Math.floor(Math.random() * 1e6);
    setHistory(archived);
    setSeed(sd);
    setWeek(generateWeek(sd, seenFrom(archived), calTarget, {}, famCooks));
    setBuiltFor(signature({}, famCooks));
    setWeekStart(null);
    setLog({});
    setChecked({});
    setAway({});
    setStartPick(comingSunday());
    setView("plan");
  };

  const logOf = (i: number): DayLog => (dateOf(i) ? log[dateOf(i)!] || {} : {});
  const markDay = (i: number) => {
    const t = dateOf(i);
    if (!t) return;
    setLog((L) => {
      const cur = (L[t] || {}).day;
      const nx = cur === undefined ? "on" : cur === "on" ? "off" : undefined;
      const e: DayLog = { ...(L[t] || {}) };
      if (nx) e.day = nx;
      else delete e.day;
      return { ...L, [t]: e };
    });
  };
  const rerollDay = (i: number) => setWeek((w) => regenerateDay(w, i, Math.floor(Math.random() * 1e6), calTarget, away, famCooks));
  const toggleCooked = (i: number) => {
    const t = dateOf(i);
    if (!t) return;
    setLog((L) => ({ ...L, [t]: { ...(L[t] || {}), cooked: !(L[t] || {}).cooked } }));
  };

  const adherence = useMemo(() => {
    if (!weekStart) return null;
    let on = 0,
      marked = 0;
    week.forEach((_, i) => {
      const v = (log[addDays(weekStart, i)] || {}).day;
      if (!v) return;
      marked++;
      if (v === "on") on++;
    });
    return { marked, on };
  }, [week, log, weekStart]);

  /* ---- the weigh-in loop ---- */
  const trend = useMemo(() => {
    const rows = Object.entries(weights).sort((a, b) => a[0].localeCompare(b[0]));
    if (rows.length < 3) return { rows, need: 3 - rows.length } as const;
    const span = (parseISO(rows[rows.length - 1][0]).getTime() - parseISO(rows[0][0]).getTime()) / 604800000;
    if (span <= 0) return { rows, need: 0 };
    const rate = (rows[0][1] - rows[rows.length - 1][1]) / span;
    let advice: { dir: number; why: string };
    if (rate > 2.5) advice = { dir: +250, why: `Losing ${rate.toFixed(1)} lb/wk — faster than you want. That pace costs muscle.` };
    else if (rate < 1) advice = { dir: -200, why: `Losing ${rate.toFixed(1)} lb/wk — the estimate was probably high.` };
    else advice = { dir: 0, why: `Losing ${rate.toFixed(1)} lb/wk. That's the range you want — leave it alone.` };
    return { rows, rate, advice, need: 0 };
  }, [weights]);

  const logWeight = () => {
    const v = parseFloat(wIn);
    if (!v || v < 50 || v > 700) return;
    setWeights((w) => ({ ...w, [todayISO()]: v }));
    setWIn("");
  };

  /* ---- day edits ---- */
  const upd = (day: string, fn: (d: Week[number]) => Week[number]) => setWeek((w) => w.map((d) => (d.day === day ? fn(d) : d)));
  const setDinner = (day: string, id: string) => upd(day, (d) => ({ ...d, dinner: { id, p: d.dinner.p || 1.5, ...defaultPlate(id) } }));
  const toggle = (day: string, key: "sides" | "addons" | "family", id: string) =>
    upd(day, (d) => {
      const cur = d.dinner[key] || [];
      return { ...d, dinner: { ...d.dinner, [key]: cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id] } };
    });
  const setP = (day: string, delta: number) =>
    upd(day, (d) => ({ ...d, dinner: { ...d.dinner, p: Math.max(0.5, Math.round(((d.dinner.p || 1) + delta) * 4) / 4) } }));
  const setPfb = (day: string, delta: number) => upd(day, (d) => ({ ...d, pfb: Math.max(0.5, Math.round(((d.pfb || 1) + delta) * 4) / 4) }));
  const setSv = (day: string, delta: number, cur: number) =>
    upd(day, (d) => ({ ...d, dinner: { ...d.dinner, svLock: Math.max(1, (d.dinner.svLock ?? cur) + delta) } }));
  const clearSv = (day: string) =>
    upd(day, (d) => {
      const n: Dinner = { ...d.dinner };
      delete n.svLock;
      return { ...d, dinner: n };
    });

  /* ---- travel ---- */
  const applyTrip = () => {
    const a = awaySet(trip.fromDay, trip.fromSlot, trip.toDay, trip.toSlot);
    const sd = Math.floor(Math.random() * 1e6);
    setAway(a);
    setSeed(sd);
    setWeek(generateWeek(sd, lastSeen, calTarget, a, famCooks));
    setBuiltFor(signature(a, famCooks));
    setShowTravel(false);
    setView("plan");
  };
  const rebuildForTravel = () => {
    const sd = Math.floor(Math.random() * 1e6);
    setSeed(sd);
    setWeek(generateWeek(sd, lastSeen, calTarget, away, famCooks));
    setBuiltFor(signature(away, famCooks));
  };
  const toggleAway = (i: number, slot: Slot) =>
    setAway((a) => {
      const k = mealKey(i, slot),
        n = { ...a };
      if (n[k]) delete n[k];
      else n[k] = true;
      return n;
    });

  /* ---- derived views ---- */
  const mine = useMemo(() => mineByDay(week, away), [week, away]);
  const svOf = (i: number) => svOfDomain(week, i, away, share, famCooks, mine);
  const cooksOn = (i: number) => !(away[mealKey(i, "dinner")] && !famCooks);
  const isAway = (i: number, slot: Slot) => !!away[mealKey(i, slot)];
  const daysAway = week.filter((_, i) => mealsAway(away, i) > 0).length;
  const totalAway = Object.keys(away).length;

  const uses = useMemo(() => usesByDay(week), [week]);
  const stale = useMemo(() => staleWarnings(week, away, share, famCooks), [week, away, share, famCooks]);
  const priorFor = (i: number): string[] =>
    week
      .slice(0, i)
      .map((d) => d.dinner.id)
      .filter((x): x is string => !!x)
      .filter((id) => rec(id) && !rec(id)!.noLeftover)
      .filter((v, x, a) => a.indexOf(v) === x);

  const shopping = useMemo(() => shoppingList(week, away, share, famCooks, pantry), [week, away, share, famCooks, pantry]);
  const aisleItems = shopping.out;
  const usage = useMemo(() => {
    const u: Record<string, (typeof shopping.verify)[number]> = {};
    [...Object.values(shopping.out).flat(), ...shopping.verify, ...shopping.onhand].forEach((i) => {
      u[i.name] = i;
    });
    return u;
  }, [shopping]);

  const buyList = [...Object.values(aisleItems).flat(), ...shopping.verify];
  const totalItems = buyList.length;
  const doneItems = buyList.filter((i) => checked[i.key]).length;
  const homeDays = week.filter((_, i) => mealsAway(away, i) < 3);
  const avg = (f: (m: Macros) => number) =>
    homeDays.length ? homeDays.reduce((s, d) => s + f(dayMacros(d, away, week.indexOf(d))), 0) / homeDays.length : 0;

  const dIdx = week.findIndex((d) => d.day === dayTab);
  const D = week[dIdx];
  const fbLabel = (d: Week[number]): string =>
    d.fb.k === "left" ? `${rec(d.fb.id)!.name} — leftovers` : d.fb.k === "rec" ? rec(d.fb.id)!.name : fbrk(d.fb.id)!.n;

  return {
    // state
    view, setView, seed, week, share, setShare, openDay, setOpenDay, dayTab, setDayTab,
    sheet, setSheet, showLib, setShowLib, showPantry, setShowPantry, showOnHand, setShowOnHand,
    pantry, setPantry, away, setAway, famCooks, setFamCooks, showTravel, setShowTravel, trip, setTrip,
    checked, setChecked, history, weekStart, startPick, setStartPick, log, weights, wIn, setWIn,
    calTarget, setCalTarget, note,
    // persistence + backup
    exportData, importData,
    // rotation / plan lifecycle
    lastSeen, clearHistory, planStale, regenerate, dateOf, acceptPlan, startNewWeek,
    logOf, markDay, rerollDay, toggleCooked, adherence, trend, logWeight,
    // day edits
    upd, setDinner, toggle, setP, setPfb, setSv, clearSv,
    // travel
    applyTrip, rebuildForTravel, toggleAway,
    // derived
    mine, svOf, cooksOn, isAway, daysAway, totalAway, uses, stale, priorFor,
    shopping, aisleItems, usage, buyList, totalItems, doneItems, homeDays, avg,
    dIdx, D, fbLabel,
  };
}

export type AppState = ReturnType<typeof useAppState>;
