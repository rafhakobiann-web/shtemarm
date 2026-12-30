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

  it("keeps the printable A4 sheet visible despite the global print hide rule", () => {
    const session = source("src/components/HistorySession.tsx");
    const math = source("src/routes/math.index.tsx");
    const assessment = source("src/routes/assessment-builder.tsx");
    const printStyles = source("src/exam-print.css");
    expect(session).toContain("Ներբեռնել PDF / Տպել");
    expect(session).toContain("units.map((printUnit, i)");
    expect(math).toContain("exam.map((item, i)");
    expect(assessment).toContain("window.print()");
    expect(printStyles).toContain("body:has(.sht-exam-print-sheet) .sht-exam-print-sheet *");
    expect(printStyles).toContain("visibility: visible !important");
    expect(printStyles).toContain("position: static !important");
    expect(printStyles).toContain("size: A4 portrait");
    expect(printStyles).toContain("break-inside: avoid");
    expect(printStyles).toContain("color-scheme: light");
    expect(printStyles).toContain("background: #ffffff !important");
    expect(printStyles).toContain('font-family: Sylfaen, Arial, "Noto Sans Armenian"');
    expect(printStyles).toContain('html[data-print-theme="dark"]');
    expect(printStyles).toContain("background: #0b1220 !important");
    expect(printStyles).toContain("color: #f8fafc !important");
    expect(printStyles).toMatch(/\.sht-exam-print-sheet \{[^}]*color: #111827 !important;[^}]*background: #ffffff !important;/);
    expect(printStyles).toContain(".sht-exam-print-sheet * {");
    expect(printStyles).toContain(".assessment-paper * {");
    expect(assessment).toContain("<PrintThemeControl />");
    expect(printStyles).toContain("color: #111827 !important");
    expect(printStyles).toContain("background: #ffffff !important");
    expect(printStyles).toContain("background: #f1f5f9 !important");
    expect(printStyles).toContain("-webkit-print-color-adjust: exact");
    expect(printStyles).toContain('[role="button"]:not([data-english-word])');
    expect(printStyles).toContain(".sht-exam-print-sheet [data-english-word]");
  });
});
