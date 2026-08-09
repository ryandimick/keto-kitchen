/* ============================================================
   Dates are YYYY-MM-DD strings parsed in LOCAL time.
   Do not switch to Date objects or UTC — see CLAUDE.md Part 5.
   ============================================================ */

export const iso = (d: Date): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export const parseISO = (t: string): Date => {
  const [y, m, dd] = t.split("-").map(Number);
  return new Date(y, m - 1, dd);
};

export const addDays = (t: string, n: number): string => {
  const d = parseISO(t);
  d.setDate(d.getDate() + n);
  return iso(d);
};

export const todayISO = (): string => iso(new Date());

/** Upcoming Sunday, or today if today is Sunday. */
export const comingSunday = (): string => {
  const d = new Date();
  d.setDate(d.getDate() + ((7 - d.getDay()) % 7));
  return iso(d);
};

export const shortDate = (t: string): string =>
  parseISO(t).toLocaleDateString(undefined, { month: "short", day: "numeric" });

export const longDate = (t: string): string =>
  parseISO(t).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
