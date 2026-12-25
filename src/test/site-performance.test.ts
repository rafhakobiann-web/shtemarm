import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const source = (path: string) => readFileSync(path, "utf8");

describe("site visual and performance foundations", () => {
  it("loads the global design system through one bundled stylesheet entry", () => {
    const root = source("src/routes/__root.tsx");
    const bundle = source("src/site-styles.css");
    expect(root).toContain('import "../site-styles.css";');
    expect(root).not.toMatch(/\.css\?url/);
    expect(root).not.toContain("href: appCss");
    expect(bundle).toContain('@import "./styles.css";');
    expect(bundle).toContain('@import "./winter-premium.css";');
    expect(bundle).toContain('@import "./exam-print.css";');
    expect(bundle.indexOf('@import "./styles.css";')).toBeLessThan(
      bundle.indexOf('@import "./winter-premium.css";'),
    );
  });

  it("uses variable font ranges and avoids a separate mono font download", () => {
    const root = source("src/routes/__root.tsx");
    const styles = source("src/styles.css");
    expect(root).toContain("Noto+Sans+Armenian:wght@400..800");
    expect(root).toContain("Noto+Serif+Armenian:wght@400..700");
    expect(root).toContain("&display=swap");
    expect(root).not.toContain("JetBrains+Mono");
    expect(styles).toContain("--font-mono: ui-monospace");
  });

  it("keeps motion subtle and respects reduced-motion preferences", () => {
    const winter = source("src/winter-premium.css");
    expect(winter).toContain("@media (hover: hover) and (pointer: fine)");
    expect(winter).toContain("@media (prefers-reduced-motion: reduce)");
    expect(winter).toContain("text-wrap: balance");
  });
});
