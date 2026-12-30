import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(path, "utf8");

describe("printable test appearance", () => {
  it("offers both white and dark variants in every print workflow", () => {
    const control = read("src/components/PrintThemeControl.tsx");
    expect(control).toContain('useState<PrintTheme>("light")');
    expect(control).toContain('setTheme("light")');
    expect(control).toContain('setTheme("dark")');
    expect(control).toContain("document.documentElement.dataset.printTheme = theme");
    for (const path of [
      "src/components/HistorySession.tsx",
      "src/routes/assessment-builder.tsx",
      "src/routes/math.index.tsx",
    ]) expect(read(path)).toContain("<PrintThemeControl />");
  });

  it("keeps a readable white default and provides a high-contrast dark print palette", () => {
    const css = read("src/exam-print.css");
    expect(css).toContain("background: #ffffff !important");
    expect(css).toContain("color: #111827 !important");
    expect(css).toContain('html[data-print-theme="dark"]');
    expect(css).toContain("background: #0b1220 !important");
    expect(css).toContain("color: #f8fafc !important");
    expect(css).toContain("print-color-adjust: exact");
    expect(css).toContain("-webkit-print-color-adjust: exact");
  });
});
