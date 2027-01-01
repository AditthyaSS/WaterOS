import type { WaterOSState } from "./types";
import { waterOSStateSchema } from "./validation";

const KEY = "wateros-demo-state-v1";
export function loadState(fallback: WaterOSState) {
  if (typeof window === "undefined") return fallback;
  try {
    const saved = window.localStorage.getItem(KEY);
    if (!saved) return fallback;
    const parsed = waterOSStateSchema.safeParse(JSON.parse(saved));
    return parsed.success ? parsed.data : fallback;
  } catch {
    return fallback;
  }
}
export function saveState(state: WaterOSState) {
  try {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(KEY, JSON.stringify(state));
    }
  } catch {
    // Browser storage can be disabled or full; the in-memory session remains usable.
  }
}
export function resetState() {
  try {
    if (typeof window !== "undefined") window.localStorage.removeItem(KEY);
  } catch {
    // Browser storage can be disabled; the in-memory session can still reset.
  }
}
