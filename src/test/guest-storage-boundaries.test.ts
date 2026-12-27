import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { learningStorage, setLearningUserId, setGuestMode } from "@/lib/guest-mode";

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  setGuestMode(false);
  setLearningUserId(undefined);
});
afterEach(() => {
  setGuestMode(false);
  setLearningUserId(undefined);
  localStorage.clear();
  sessionStorage.clear();
});

describe("student-scoped learning storage", () => {
  it("keeps saved learning records separate for different accounts", () => {
    setLearningUserId("student-a");
    learningStorage.setItem("mistakes", JSON.stringify(["a-only"]));
    expect(learningStorage.getItem("mistakes")).toBe(JSON.stringify(["a-only"]));

    setLearningUserId("student-b");
    expect(learningStorage.getItem("mistakes")).toBeNull();
    learningStorage.setItem("mistakes", JSON.stringify(["b-only"]));

    setLearningUserId("student-a");
    expect(learningStorage.getItem("mistakes")).toBe(JSON.stringify(["a-only"]));
    expect(localStorage.getItem("shtemarm:user:student-b:mistakes")).toBe(JSON.stringify(["b-only"]));
  });

  it("keeps signed-out activity in session storage, not a previous account's namespace", () => {
    setLearningUserId("student-a");
    learningStorage.setItem("mistakes", "private-account-data");

    setLearningUserId(null);
    expect(learningStorage.getItem("mistakes")).toBeNull();
    learningStorage.setItem("mistakes", "anonymous-session-data");

    expect(sessionStorage.getItem("shtemarm:anonymous-session:mistakes")).toBe("anonymous-session-data");
    expect(localStorage.getItem("shtemarm:user:student-a:mistakes")).toBe("private-account-data");
    expect(localStorage.getItem("mistakes")).toBeNull();
  });

  it("clears anonymous session records when a signed-in student signs out", () => {
    setLearningUserId(null);
    learningStorage.setItem("recent-study", "anonymous");
    expect(sessionStorage.getItem("shtemarm:anonymous-session:recent-study")).toBe("anonymous");

    setLearningUserId("student-a");
    setLearningUserId(null);
    expect(sessionStorage.getItem("shtemarm:anonymous-session:recent-study")).toBeNull();
  });

  it("does not expose or overwrite saved records while guest mode is active", () => {
    setLearningUserId("student-a");
    learningStorage.setItem("mistakes", "private-account-data");
    setGuestMode(true);

    expect(learningStorage.getItem("mistakes")).toBeNull();
    learningStorage.setItem("mistakes", "guest-data");
    learningStorage.removeItem("mistakes");

    expect(localStorage.getItem("shtemarm:user:student-a:mistakes")).toBe("private-account-data");
    setGuestMode(false);
    expect(learningStorage.getItem("mistakes")).toBe("private-account-data");
  });

  it("routes every personal learning store through the account-aware boundary", () => {
    const files = [
      "src/lib/legacyMistakeRecovery.ts",
      "src/components/PhysicsSourceNotes.tsx",
      "src/routes/study-plan.tsx",
      "src/routes/search.tsx",
      "src/routes/chat.tsx",
      "src/lib/recent-study.ts",
      "src/lib/study-scratchpad.ts",
    ];
    for (const path of files) {
      const source = readFileSync(path, "utf8");
      expect(source, path).toContain("learningStorage");
      expect(source, path).not.toMatch(/\\blocalStorage\\.(?:getItem|setItem|removeItem)/);
    }
    const personalization = readFileSync("src/components/PersonalizationControls.tsx", "utf8");
    expect(personalization).toContain("learningStorage.setItem(USERNAME_KEY");
    expect(personalization).toContain("readUsername()");
    expect(personalization).not.toContain("username: value.username");
  });

  it("preserves the legacy device-only namespace before account identity is known", () => {
    localStorage.setItem("device-preference", "offline");
    expect(learningStorage.getItem("device-preference")).toBe("offline");
  });
});
