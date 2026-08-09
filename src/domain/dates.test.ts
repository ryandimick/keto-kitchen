import { describe, it, expect } from "vitest";
import { iso, parseISO, addDays, comingSunday } from "./dates";

describe("dates roll over correctly (local YYYY-MM-DD)", () => {
  it("adds days across a month boundary", () => {
    expect(addDays("2026-01-30", 3)).toBe("2026-02-02");
  });

  it("adds across a year boundary", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-12-28", 6)).toBe("2027-01-03");
  });

  it("handles the 2028 leap day", () => {
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
    expect(addDays("2028-02-29", 1)).toBe("2028-03-01");
    expect(addDays("2028-03-01", -1)).toBe("2028-02-29");
  });

  it("treats 2026 and 2100 as non-leap years", () => {
    expect(addDays("2026-02-28", 1)).toBe("2026-03-01");
    expect(addDays("2100-02-28", 1)).toBe("2100-03-01");
  });

  it("treats 2000 as a leap year (divisible by 400)", () => {
    expect(addDays("2000-02-28", 1)).toBe("2000-02-29");
  });

  it("parses in local time, not UTC (no off-by-one)", () => {
    const d = parseISO("2026-03-15");
    expect([d.getFullYear(), d.getMonth(), d.getDate()]).toEqual([2026, 2, 15]);
    expect(iso(d)).toBe("2026-03-15");
    expect(iso(parseISO("2026-08-08"))).toBe("2026-08-08");
  });

  it("comingSunday lands on a Sunday", () => {
    expect(parseISO(comingSunday()).getDay()).toBe(0);
  });
});
