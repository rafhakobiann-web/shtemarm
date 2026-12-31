import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const page = readFileSync("src/routes/changelog.tsx", "utf8");
const header = readFileSync("src/components/AppHeader.tsx", "utf8");
const script = readFileSync("scripts/update-changelog.mjs", "utf8");
const workflow = readFileSync(".github/workflows/update-changelog.yml", "utf8");
const packageJson = readFileSync("package.json", "utf8");
const notes = readFileSync("CHANGELOG.md", "utf8");

describe("Updates page", () => {
  it("is named Updates in the menu and on the page", () => {
    expect(header).toContain('updates:"Updates"');
    expect(header).toContain('updates:"Թարմացումներ"');
    expect(header).toContain('updates:"Обновления"');
    expect(page).toContain('{en ? "Updates" : ru ? "Обновления" : "Թարմացումներ"}');
    expect(page).toContain("Shtemarm · Updates");
  });

  it("has an automation that adds a new entry after each major change", () => {
    expect(packageJson).toContain('"updates": "node scripts/update-changelog.mjs"');
    expect(script).toContain("const updates = [");
    expect(script).toContain("scripts/changelog-state.json");
    expect(script).toContain("CHANGELOG.md");
    expect(workflow).toContain("node scripts/update-changelog.mjs");
    expect(workflow).toContain("contents: write");
    expect(workflow).toContain("branches:");
    expect(workflow).toContain("- main");
    expect(existsSync("scripts/changelog-state.json")).toBe(true);
    const state = JSON.parse(readFileSync("scripts/changelog-state.json", "utf8")) as { lastCommit?: unknown };
    expect(typeof state.lastCommit).toBe("string");
  });

  it("lists the latest major changes in all three languages", () => {
    for (const title of [
      "Updates page refreshes after each major change",
      "Clearer math video lessons with examples",
      "Better math solutions and 3D drawings",
      "Printable tests for every subject",
    ]) {
      expect(page).toContain(title);
      expect(notes).toContain(title);
    }
    expect(page).toContain("titleHy:");
    expect(page).toContain("titleRu:");
  });
});
