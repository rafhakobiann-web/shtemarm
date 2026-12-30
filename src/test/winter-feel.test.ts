import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(path, "utf8");

describe("winter feel and loading", () => {
  it("has no static snow caps on subject icons or cards", () => {
    const css = read("src/premium-light.css") + read("src/winter-premium.css");
    expect(css).not.toContain(".sht-subject-icon::after");
    expect(css).not.toContain("explore-subject-snowy");
    expect(read("src/routes/explore.tsx")).not.toContain("explore-subject-snowy");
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

  it("renders passive site-wide snow visibly above page content", () => {
    const root = read("src/routes/__root.tsx");
    const component = read("src/components/GlobalSnow.tsx");
    const css = read("src/winter-premium.css");
    expect(root).toContain("<GlobalSnow />");
    expect(component).toContain("MAX_FLAKES = 120");
    expect(component).toContain('<canvas ref={canvasRef} className="global-snow" aria-hidden="true" />');
    expect(component).not.toMatch(/pointermove|pointerdown/);
    expect(component).toContain("prefers-reduced-motion: reduce");
    expect(component).toContain('document.hidden ? stop() : start()');
    expect(css).toContain("z-index: 9000");
    expect(css).toContain("pointer-events: none");
  });

  it("does not apply motion blur to the page or snow", () => {
    const component = read("src/components/GlobalSnow.tsx");
    const css = read("src/winter-premium.css");
    expect(component).not.toContain("--site-motion-blur");
    expect(css).not.toContain("--site-motion-blur");
    expect(css).not.toContain("filter: blur(");
    expect(css).not.toContain("translate: var(--snow-gust-x");
  });

  it("adds a small Santa hat to the shared Shtemarm logo asset", () => {
    const logo = read("public/shtemarm-logo.svg");
    expect(logo).toContain("Santa hat");
    expect(logo).toContain("santa-red");
    expect(logo).toContain('fill="#fff"');
    const usedLogo = read("public/shtemtheme-logo.svg");
    expect(usedLogo).toContain("santa-red");
    expect(usedLogo).toContain('fill="#fff"');
  });

  it("keeps the snow playground component available without mounting a floating launcher", () => {
    const root = read("src/routes/__root.tsx");
    const playground = read("src/components/SnowPlayground.tsx");
    const css = read("src/winter-premium.css");
    expect(root).not.toContain("<SnowPlayground />");
    expect(playground).toContain("useLang()");
    expect(playground).toContain("SNOWBALL_LIMIT = 3");
    expect(playground).toContain("setSnowmanBuilt(true)");
    expect(playground).toContain("aria-expanded");
    expect(css).not.toContain(".global-snow::before");
    expect(css).not.toContain(".global-snow::after");
    expect(css).toContain(".snow-playground");
    expect(css).toContain("env(safe-area-inset-bottom)");
  });
});
