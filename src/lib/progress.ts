import { useSyncExternalStore } from "react";
import { recordQuestActivity } from "@/lib/gamification";
import { supabase, hasSupabaseConfig } from "@/integrations/supabase/client";
import { isGuestMode, setGuestMode } from "@/lib/guest-mode";

export type Progress = {
  answers: Record<string, 0 | 1>; // question id -> last result
  xp: number;
  streak: number; // days in a row
  lastDay: string;
  exams: { date: string; book: number; score: number; total: number }[];
  mode: "game" | "classic";
};

const KEY = "shtemaran-progress-v1";
const GUEST_UPGRADE_KEY = "shtemarm:guest-progress-upgrade:v1";
const GUEST_UPGRADE_USER_KEY = "shtemarm:guest-progress-upgrade-user:v1";
let pendingGuestProgressUserId: string | null = null;
const userProgressKey = (userId: string) => `${KEY}:user:${userId}`;
const empty: Progress = { answers: {}, xp: 0, streak: 0, lastDay: "", exams: [], mode: "game" };
let pendingGuestProgress: Progress | null = null;
let upgradePromise: Promise<void> | null = null;

/**
 * Old/partial browser storage must never crash the homepage. In particular,
 * Object.values(progress.answers) throws if a previous version saved null.
 */
export function normalizeProgress(value: unknown): Progress {
  if (!value || typeof value !== "object" || Array.isArray(value)) return { ...empty, answers: {}, exams: [] };
  const v = value as Record<string, unknown>;
  const candidate = v.answers && typeof v.answers === "object" && !Array.isArray(v.answers)
    ? v.answers as Record<string, unknown> : {};
  const answers: Record<string, 0 | 1> = {};
  for (const [key, answer] of Object.entries(candidate).slice(-25000)) {
    if (key.length <= 256 && (answer === 0 || answer === 1)) answers[key] = answer;
  }
  const number = (n: unknown) => typeof n === "number" && Number.isFinite(n) && n >= 0 ? n : 0;
  const exams = Array.isArray(v.exams) ? v.exams.filter(
    (item): item is Progress["exams"][number] =>
      item !== null && typeof item === "object" &&
      typeof item.date === "string" && item.date.length < 40 &&
      typeof item.book === "number" && Number.isFinite(item.book) &&
      typeof item.score === "number" && Number.isFinite(item.score) &&
      typeof item.total === "number" && Number.isFinite(item.total),
  ).slice(-50) : [];
  return {
    answers,
    xp: number(v.xp),
    streak: number(v.streak),
    lastDay: typeof v.lastDay === "string" ? v.lastDay.slice(0, 10) : "",
    exams,
    mode: v.mode === "classic" ? "classic" : "game",
  };
}
let state: Progress = { ...empty };
let loaded = false;
let activeUserId: string | null = null;
const subs = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  if (isGuestMode()) {
    state = normalizeProgress(null);
    return;
  }
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) state = normalizeProgress(JSON.parse(raw));
  } catch {
    /* ignore */
  }
}

let syncTimer: ReturnType<typeof setTimeout> | undefined;
function persist() {
  // Progress must remain usable even when storage is blocked or its quota is exhausted.
  if (typeof window !== "undefined" && !isGuestMode()) {
    try {
      window.localStorage.setItem(activeUserId ? userProgressKey(activeUserId) : KEY, JSON.stringify(state));
    } catch {
      // Keep the in-memory copy; storage can fail in private or restricted browser contexts.
    }
  }
  subs.forEach((f) => f());
  if (typeof window !== "undefined" && !isGuestMode()) {
    if (syncTimer) clearTimeout(syncTimer);
    syncTimer = setTimeout(() => {
      void pushRemote().catch(() => {
        // Local progress remains available when authentication or the network is unavailable.
      });
    }, 1500);
  }
}

export function update(fn: (p: Progress) => Progress) {
  load();
  state = fn(state);
  persist();
}

/** Start a clean guest session without reading or deleting a student's saved data. */
export function resetGuestProgress() {
  activeUserId = null;
  pendingGuestProgress = null;
  pendingGuestProgressUserId = null;
  state = normalizeProgress(null);
  loaded = true;
  if (typeof window !== "undefined") {
    try { window.localStorage.removeItem(GUEST_UPGRADE_KEY); window.localStorage.removeItem(GUEST_UPGRADE_USER_KEY); } catch { /* storage unavailable */ }
  }
  subs.forEach((f) => f());
}

/** Activate an account-specific local cache before rendering its private progress. */
export function activateProgressAccount(userId: string | null) {
  if (userId === activeUserId && loaded) return;
  activeUserId = userId;
  if (!userId) {
    if (!isGuestMode()) state = normalizeProgress(null);
  } else {
    try {
      const raw = window.localStorage.getItem(userProgressKey(userId));
      state = raw ? normalizeProgress(JSON.parse(raw)) : normalizeProgress(null);
    } catch {
      state = normalizeProgress(null);
    }
  }
  loaded = true;
  subs.forEach((f) => f());
}

/** Explicit consent to carry this guest session into an account. */
export function prepareGuestUpgrade() {
  load();
  pendingGuestProgress = normalizeProgress(state);
  pendingGuestProgressUserId = null;
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(GUEST_UPGRADE_KEY, JSON.stringify(pendingGuestProgress));
    window.localStorage.removeItem(GUEST_UPGRADE_USER_KEY);
  } catch { /* keep the in-memory snapshot */ }
}

function readPendingGuestProgress(): Progress | null {
  if (pendingGuestProgress) return pendingGuestProgress;
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(GUEST_UPGRADE_KEY);
    if (!raw) return null;
    pendingGuestProgress = normalizeProgress(JSON.parse(raw));
    return pendingGuestProgress;
  } catch {
    return null;
  }
}

const today = () => new Date().toISOString().slice(0, 10);

export function recordAnswer(id: string, correct: boolean, xp = 10) {
  recordQuestActivity(id, "answered");
  update((p) => {
    const d = today();
    let streak = p.streak;
    if (p.lastDay !== d) {
      const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
      streak = p.lastDay === y ? p.streak + 1 : 1;
    }
    return { ...p, answers: { ...p.answers, [id]: correct ? 1 : 0 }, xp: p.xp + (correct ? xp : 0), streak, lastDay: d };
  });
}

export function useProgress(): Progress {
  return useSyncExternalStore(
    (f) => {
      load();
      subs.add(f);
      return () => subs.delete(f);
    },
    () => {
      load();
      return state;
    },
    () => empty,
  );
}

export const level = (xp: number) => Math.floor(Math.sqrt(xp / 50)) + 1;
export const levelFloor = (l: number) => (l - 1) ** 2 * 50;

// ---- online sync (when signed in) ----
function merge(a: Progress, b: Progress): Progress {
  const seen = new Set(a.exams.map((e) => e.date));
  return {
    ...a,
    answers: { ...b.answers, ...a.answers },
    xp: Math.max(a.xp, b.xp),
    streak: a.lastDay >= b.lastDay ? a.streak : b.streak,
    lastDay: a.lastDay >= b.lastDay ? a.lastDay : b.lastDay,
    exams: [...a.exams, ...b.exams.filter((e) => !seen.has(e.date))].slice(-50),
  };
}

async function pushRemote() {
  if (!hasSupabaseConfig() || isGuestMode() || !activeUserId) return;
  const { data } = await supabase.auth.getSession();
  const uid = data.session?.user.id;
  if (!uid || uid !== activeUserId) return;
  // XP, streaks and achievements are computed in the browser, so they are stored as client-reported.
  const { error } = await supabase.from("user_progress").upsert({ user_id: uid, data: { ...state, reported_by: "client" } as never, updated_at: new Date().toISOString() });
  if (error) throw error;
}

/** Merge the explicitly offered guest snapshot, never unrelated prior local data. */
export function completeGuestUpgrade(): Promise<void> {
  if (upgradePromise) return upgradePromise;
  upgradePromise = (async () => {
    if (!hasSupabaseConfig()) throw new Error("Progress sync unavailable");
    const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
    if (sessionError) throw sessionError;
    const uid = sessionData.session?.user.id;
    if (!uid) throw new Error("Sign in required");
    const reservedUserId = pendingGuestProgressUserId ?? (() => {
      try { return window.localStorage.getItem(GUEST_UPGRADE_USER_KEY); }
      catch { return null; }
    })();
    if (reservedUserId && reservedUserId !== uid) {
      throw new Error("Guest progress upgrade is reserved for a different account");
    }
    if (!reservedUserId) {
      pendingGuestProgressUserId = uid;
      try { window.localStorage.setItem(GUEST_UPGRADE_USER_KEY, uid); } catch { /* keep the in-memory reservation */ }
    }
    activateProgressAccount(uid);
    const guestProgress = readPendingGuestProgress();
    const { data: row, error } = await supabase.from("user_progress").select("data").eq("user_id", uid).maybeSingle();
    if (error) throw error;
    const accountProgress = merge(state, normalizeProgress(row?.data));
    state = guestProgress ? merge(guestProgress, accountProgress) : accountProgress;
    loaded = true;
    setGuestMode(false);
    persist();
    if (syncTimer) {
      clearTimeout(syncTimer);
      syncTimer = undefined;
    }
    await pushRemote();
    pendingGuestProgress = null;
    pendingGuestProgressUserId = null;
    if (typeof window !== "undefined") {
      try { window.localStorage.removeItem(GUEST_UPGRADE_KEY); window.localStorage.removeItem(GUEST_UPGRADE_USER_KEY); } catch { /* storage unavailable */ }
    }
  })().finally(() => { upgradePromise = null; });
  return upgradePromise;
}

export async function pullAndMerge() {
  if (!hasSupabaseConfig()) return;
  const { data } = await supabase.auth.getSession();
  const uid = data.session?.user.id;
  if (!uid) {
    activateProgressAccount(null);
    return;
  }
  activateProgressAccount(uid);
  if (readPendingGuestProgress()) {
    await completeGuestUpgrade();
    return;
  }
  if (isGuestMode()) setGuestMode(false);
  // Never merge the unscoped legacy device cache into an account: it may belong
  // to a different student who previously used this browser. Only the explicit
  // guest-upgrade flow may transfer an anonymous snapshot into an account.
  const { data: row, error } = await supabase.from("user_progress").select("data").eq("user_id", uid).maybeSingle();
  if (error) throw error;
  state = merge(state, normalizeProgress(row?.data));
  persist();
}
