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

/**
 * Select the storage namespace for the currently authenticated student.
 * undefined = legacy device-only/offline mode before auth is configured;
 * null = signed out (session-only data); string = one authenticated account.
 */
let activeLearningUserId: string | null | undefined = undefined;
export function setLearningUserId(userId: string | null | undefined): void {
  const previousUserId = activeLearningUserId;
  if (previousUserId && userId === null && typeof window !== "undefined") {
    // Do not carry an earlier anonymous session into the next signed-out visit.
    try {
      for (let i = window.sessionStorage.length - 1; i >= 0; i--) {
        const key = window.sessionStorage.key(i);
        if (key?.startsWith("shtemarm:anonymous-session:")) window.sessionStorage.removeItem(key);
      }
    } catch { /* Session storage may be blocked. */ }
  }
  activeLearningUserId = userId;
  if (typeof window !== "undefined") window.dispatchEvent(new Event("shtemarm:learning-user-changed"));
}

function storageKey(key: string): string {
  if (activeLearningUserId === undefined) return key;
  if (activeLearningUserId === null) return "shtemarm:anonymous-session:" + key;
  return "shtemarm:user:" + encodeURIComponent(activeLearningUserId) + ":" + key;
}

/**
 * Learning records are private to the active account. Signed-out activity is
 * session-only; guest mode deliberately reads and writes nothing so it cannot
 * expose or overwrite a previous student's saved work.
 */
export const learningStorage: Pick<Storage, "getItem" | "setItem" | "removeItem"> = {
  getItem(key) {
    if (typeof window === "undefined" || isGuestMode()) return null;
    try {
      const name = storageKey(key);
      return activeLearningUserId === null
        ? window.sessionStorage.getItem(name)
        : window.localStorage.getItem(name);
    } catch { return null; }
  },
  setItem(key, value) {
    if (typeof window === "undefined" || isGuestMode()) return;
    try {
      const name = storageKey(key);
      if (activeLearningUserId === null) window.sessionStorage.setItem(name, value);
      else window.localStorage.setItem(name, value);
    } catch { /* Storage can be blocked or full; learning continues in memory. */ }
  },
  removeItem(key) {
    if (typeof window === "undefined" || isGuestMode()) return;
    try {
      const name = storageKey(key);
      if (activeLearningUserId === null) window.sessionStorage.removeItem(name);
      else window.localStorage.removeItem(name);
    } catch { /* Storage can be unavailable. */ }
  },
};
