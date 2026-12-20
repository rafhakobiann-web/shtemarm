import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const source = (path: string) => readFileSync(path, "utf8");

describe("exam simulation setup", () => {
  it("uses a compact shared exam header and clearly explains the setup sequence", () => {
    const design = source("src/components/ExamDesign.tsx");
    expect(design).toContain("sht-exam-metrics");
    expect(design).toContain("border-b pb-4");
    expect(design).toContain("քանակը, ժամանակը և քննության ռեժիմը");
    expect(design).not.toContain("rounded-bl-full");
  });

  it("offers a wider range of custom question counts and selectable timer presets", () => {
    const workbook = source("src/components/WorkbookExamWorkspace.tsx");
    const biology = source("src/components/BiologyWorkspace.tsx");
    for (const value of ["5, 10, 15, 20, 30, 40, 60, 80, 100", "20, 30, 45, 60, 90, 120, 180, 240"]) {
      expect(workbook).toContain(value);
    }
    expect(workbook).toContain("Առանց սահմանափակման");
    expect(workbook).toContain("aria-pressed={minutes === value}");
    expect(biology).toContain("10, 20, 30, 40, 50, 70, 100");
    expect(biology).toContain("20, 30, 45, 60, 90, 120, 180, 240");
    expect(biology).toContain("aria-pressed={minutes === value}");
  });

  it("keeps the custom and full-exam modes and existing validation in place", () => {
    const workbook = source("src/components/WorkbookExamWorkspace.tsx");
    expect(workbook).toContain('setMode(option)');
    expect(workbook).toContain("validCustom");
    expect(workbook).toContain("validMinutes");
    expect(workbook).toContain("makeWorkbookExam");
    expect(workbook).toContain("recordResult");
  });
});
