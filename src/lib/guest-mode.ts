import { useSyncExternalStore } from "react";

const KEY = "shtemarm:guest-mode:v1";
const CHANGED = "shtemarm:guest-mode-changed";
let memoryGuest = false;

/** Only the mode flag survives navigation/reload in this tab, never answers. */
export function isGuestMode(): boolean {
  if (typeof window === "undefined") return false;
  try { return window.sessionStorage.getItem(KEY) === "true" || memoryGuest; }
  catch { return memoryGuest; }
}

export function setGuestMode(enabled: boolean): void {
  if (typeof window === "undefined") return;
  memoryGuest = enabled;
  try {
    if (enabled) window.sessionStorage.setItem(KEY, "true");
    else window.sessionStorage.removeItem(KEY);
  } catch { /* The mode still works in memory if browser storage is blocked. */ }
  window.dispatchEvent(new Event(CHANGED));
}

function subscribe(callback: () => void) {
  window.addEventListener(CHANGED, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(CHANGED, callback);
    window.removeEventListener("storage", callback);
  };
}
export function useGuestMode(): boolean {
  return useSyncExternalStore(subscribe, isGuestMode, () => false);
}

const PUBLIC_LEARNING = new Set([
  "/dashboard", "/explore", "/learn", "/english-tests", "/english-grammar",
  "/study-tools", "/calc", "/math-handbook", "/formulas", "/science-formulas", "/mini-games", "/flashcards",
  "/assessment-builder", "/solutions", "/changelog", "/history", "/history-book", "/biology",
]);
/** This is only public content access, not permission for account/server data. */
export function isGuestLearningPath(path: string): boolean {
  const normalized = path.replace(/\/+$/, "") || "/";
  return PUBLIC_LEARNING.has(normalized)
    || /^\/(?:book\/\d+|study\/\d+\/\d+|test\/(?:\d+|all)|subject\/[^/]+|exam\/[^/]+|level-test\/[^/]+)$/.test(normalized)
    || /^\/(?:math(?:\/(?:books|play))?|physics\/(?:books|original|scan-practice)|biology\/original)$/.test(normalized);
}

/** Never read, overwrite or remove a previous student's saved learning data. */
export const learningStorage: Pick<Storage, "getItem" | "setItem" | "removeItem"> = {
  getItem(key) {
    return typeof window === "undefined" || isGuestMode() ? null : window.localStorage.getItem(key);
  },
  setItem(key, value) {
    if (typeof window !== "undefined" && !isGuestMode()) window.localStorage.setItem(key, value);
  },
  removeItem(key) {
    if (typeof window !== "undefined" && !isGuestMode()) window.localStorage.removeItem(key);
  },
};