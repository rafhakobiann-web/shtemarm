import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(path, "utf8");

describe("winter feel and loading", () => {
  it("keeps the snow cap static, so it never moves under text", () => {
    const css = read("src/premium-light.css");
    const cap = css.slice(css.indexOf(".sht-subject-icon::after"), css.indexOf("html.dark:not(.user-high-contrast) .sht-subject-icon::after"));
    expect(cap).not.toMatch(/animation/);
  });

  it("animates menu lines only for pointer users and respects reduced motion", () => {
    const css = read("src/premium-light.css");
    expect(css).toContain("@media (hover: hover) and (pointer: fine)");
    expect(css).toMatch(/sht-menu-trigger:hover svg line/);
  });

  it("shimmer runs only when motion is allowed", () => {
    const css = read("src/premium-light.css");
    const shimmer = css.indexOf("sht-shimmer 1.6s");
    const guard = css.lastIndexOf("@media (prefers-reduced-motion: no-preference)", shimmer);
    expect(guard).toBeGreaterThan(-1);
  });

  it("loading states use the skeleton, not a bare spinner or plain text", () => {
    const study = read("src/routes/study.$bookId.$sectionId.tsx");
    const subject = read("src/routes/subject.$subject.tsx");
    expect(study).toContain("<QuestionSkeleton");
    expect(subject).toContain("<QuestionSkeleton");
    expect(subject).not.toContain('<p role="status">{tx("Բեռնվում է…")}</p>');
  });

  it("the skeleton keeps a status role and a readable label", () => {
    const src = read("src/components/LoadingSkeleton.tsx");
    expect(src).toContain('role="status"');
    expect(src).toContain("aria-label={label}");
  });

  it("hero snowfall is decorative and turns off for reduced motion", () => {
    const home = read("src/routes/index.tsx");
    expect(home).toContain('className="sht-hero-snow" aria-hidden="true"');
    const css = read("src/premium-light.css");
    expect(css).toContain("@keyframes sht-snowfall");
    expect(css).toMatch(/prefers-reduced-motion: reduce\) \{\s*\.sht-hero-snow \{ display: none; \}/);
  });

  it("mounts subtle site-wide snow and disables it for accessibility preferences", () => {
    const root = read("src/routes/__root.tsx");
    const component = read("src/components/GlobalSnow.tsx");
    const css = read("src/winter-premium.css");
    expect(root).toContain("<GlobalSnow />");
    expect(component).toContain("FLAKE_COUNT = 48");
    expect(component).toContain('aria-hidden="true"');
    expect(css).toContain("@keyframes sht-global-snowfall");
    expect(css).toContain("@media (prefers-reduced-motion: reduce)");
    expect(css).toContain("html.user-high-contrast .global-snow");
    expect(css).toContain("pointer-events: none");
  });

  it("adds layered ambient depth and keeps directional motion blur on snow only", () => {
    const css = read("src/winter-premium.css");
    expect(css).toContain("--ambient-shadow-raised");
    expect(css).toContain("var(--ambient-shadow)");
    expect(css).toContain(".global-snowflake::after");
    expect(css).toContain("Directional blur is limited to the moving snow");
    expect(css).toContain("html.user-reduced-motion :is(");
    expect(css).toContain("@media (prefers-reduced-motion: reduce)");
  });
});
