import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Progress } from "@/lib/progress";

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  maybeSingle: vi.fn(),
  upsert: vi.fn(),
}));

vi.mock("@/integrations/supabase/client", () => ({
  hasSupabaseConfig: () => true,
  supabase: {
    auth: { getSession: mocks.getSession },
    from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: mocks.maybeSingle }) }),
      upsert: mocks.upsert,
    }),
  },
}));

import { activateProgressAccount, completeGuestUpgrade, prepareGuestUpgrade, recordAnswer, resetGuestProgress } from "@/lib/progress";
import { isGuestMode, setGuestMode } from "@/lib/guest-mode";

const PROGRESS_KEY = "shtemaran-progress-v1";
const UPGRADE_KEY = "shtemarm:guest-progress-upgrade:v1";
const UPGRADE_USER_KEY = "shtemarm:guest-progress-upgrade-user:v1";
const accountKey = (id: string) => `${PROGRESS_KEY}:user:${id}`;

describe("guest to account progress upgrade", () => {
  beforeEach(() => {
    localStorage.clear();
    setGuestMode(true);
    resetGuestProgress();
    mocks.getSession.mockResolvedValue({ data: { session: { user: { id: "student-1" } } }, error: null });
    mocks.maybeSingle.mockResolvedValue({ data: null, error: null });
    mocks.upsert.mockResolvedValue({ error: null });
  });

  afterEach(() => {
    setGuestMode(false);
    localStorage.clear();
    vi.clearAllMocks();
  });

  it("does not write guest answers over existing device progress", () => {
    const previous: Progress = { answers: { previous: 1 }, xp: 500, streak: 4, lastDay: "2026-12-20", exams: [], mode: "classic" };
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(previous));

    recordAnswer("guest-q", true, 20);

    expect(JSON.parse(localStorage.getItem(PROGRESS_KEY) ?? "{}")).toEqual(previous);
    expect(mocks.upsert).not.toHaveBeenCalled();
    prepareGuestUpgrade();
    expect(localStorage.getItem(UPGRADE_KEY)).toContain("guest-q");
  });

  it("keeps each student's local cache separate and never imports the unscoped legacy cache", () => {
    const legacy: Progress = { answers: { "old-student": 1 }, xp: 900, streak: 8, lastDay: "2026-12-20", exams: [], mode: "classic" };
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(legacy));
    setGuestMode(false);

    activateProgressAccount("student-1");
    recordAnswer("student-1-question", true, 10);
    const first = JSON.parse(localStorage.getItem(accountKey("student-1")) ?? "{}") as Progress;
    expect(first.answers).toEqual({ "student-1-question": 1 });
    expect(first.answers).not.toHaveProperty("old-student");

    activateProgressAccount("student-2");
    recordAnswer("student-2-question", true, 10);
    const second = JSON.parse(localStorage.getItem(accountKey("student-2")) ?? "{}") as Progress;
    expect(second.answers).toEqual({ "student-2-question": 1 });
    expect(second.answers).not.toHaveProperty("student-1-question");
    expect(JSON.parse(localStorage.getItem(PROGRESS_KEY) ?? "{}")).toEqual(legacy);
  });

  it("does not transfer a failed guest upgrade to a different account", async () => {
    recordAnswer("guest-q", true, 20);
    prepareGuestUpgrade();
    mocks.maybeSingle.mockRejectedValueOnce(new Error("temporary network failure"));

    await expect(completeGuestUpgrade()).rejects.toThrow("temporary network failure");
    expect(localStorage.getItem(UPGRADE_USER_KEY)).toBe("student-1");

    mocks.getSession.mockResolvedValue({ data: { session: { user: { id: "student-2" } } }, error: null });
    await expect(completeGuestUpgrade()).rejects.toThrow("reserved for a different account");
    expect(mocks.upsert).not.toHaveBeenCalled();
    expect(localStorage.getItem(UPGRADE_KEY)).toContain("guest-q");
  });

  it("merges only the offered guest snapshot with the account progress", async () => {
    const previous: Progress = { answers: { previous: 1 }, xp: 500, streak: 4, lastDay: "2026-12-20", exams: [], mode: "classic" };
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(previous));
    recordAnswer("guest-q", true, 20);
    prepareGuestUpgrade();
    mocks.maybeSingle.mockResolvedValue({
      data: { data: { answers: { "account-q": 1 }, xp: 40, streak: 2, lastDay: "2026-12-24", exams: [], mode: "classic" } },
      error: null,
    });

    await completeGuestUpgrade();

    expect(mocks.upsert).toHaveBeenCalledTimes(1);
    const call = mocks.upsert.mock.calls[0]?.[0] as { user_id: string; data: Progress } | undefined;
    expect(call?.user_id).toBe("student-1");
    expect(call?.data.answers).toEqual({ "account-q": 1, "guest-q": 1 });
    expect(call?.data.xp).toBe(40);
    expect(call?.data.answers).not.toHaveProperty("previous");
    expect(isGuestMode()).toBe(false);
    expect(localStorage.getItem(UPGRADE_KEY)).toBeNull();
    const saved = JSON.parse(localStorage.getItem(accountKey("student-1")) ?? "{}") as Progress;
    expect(saved.answers).toEqual({ "account-q": 1, "guest-q": 1 });
    expect(JSON.parse(localStorage.getItem(PROGRESS_KEY) ?? "{}")).toEqual(previous);
  });
});
