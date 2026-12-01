import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const read = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");

describe("whole-site experience baseline", () => {
  it("keeps the document language synchronized with the selected interface language", () => {
    const root = read("src/routes/__root.tsx");
    expect(root).toContain("<html lang={lang}>");
    expect(root).toContain('aria-live="polite"');
  });

  it("provides a localized skip link and a shared stylesheet", () => {
    const root = read("src/routes/__root.tsx");
    const styles = read("src/site-experience-2026.css");
    expect(root).toContain('href="#main-content"');
    expect(root).toContain("Անցնել հիմնական բովանդակությանը");
    expect(root).toContain("siteExperienceCss");
    expect(styles).toContain(".skip-link:focus");
    expect(styles).toContain(":focus-visible");
    expect(styles).toContain("prefers-reduced-motion: reduce");
  });

  it("exposes the active desktop navigation destination to assistive technology", () => {
    const header = read("src/components/AppHeader.tsx");
    expect(header).toContain('aria-current={route==="/dashboard" ? "page" : undefined}');
    expect(header).toContain('aria-current={exploreActive ? "page" : undefined}');
    expect(header).toContain('aria-current={examActive ? "page" : undefined}');
  });
});
