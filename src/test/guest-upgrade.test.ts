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

import { completeGuestUpgrade, prepareGuestUpgrade, recordAnswer, resetGuestProgress } from "@/lib/progress";
import { isGuestMode, setGuestMode } from "@/lib/guest-mode";

const PROGRESS_KEY = "shtemaran-progress-v1";
const UPGRADE_KEY = "shtemarm:guest-progress-upgrade:v1";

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
    const saved = JSON.parse(localStorage.getItem(PROGRESS_KEY) ?? "{}") as Progress;
    expect(saved.answers).not.toHaveProperty("previous");
  });
});
