/* Phase 1 persistence: a single JSON blob in localStorage under keto:v3.
   Phase 2 swaps the body of load/save for Supabase behind this same interface. */

const KEY = "keto:v3";

export function loadRaw(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function saveRaw(value: string): boolean {
  try {
    localStorage.setItem(KEY, value);
    return true;
  } catch {
    return false;
  }
}
