import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(path, "utf8");

describe("premium feel", () => {
  it("preloads links on intent so navigation feels instant", () => {
    expect(read("src/router.tsx")).toContain('defaultPreload: "intent"');
  });

  it("keeps the view transition and reduced-motion guard", () => {
    const router = read("src/router.tsx");
    const layer = read("src/premium-light.css");
    expect(router).toContain("defaultViewTransition: true");
    expect(layer).toContain("@media (prefers-reduced-motion: reduce)");
  });

  it("never applies smooth page scrolling, which would slow scroll restoration", () => {
    const layer = read("src/premium-light.css");
    expect(layer).not.toMatch(/scroll-behavior:\s*smooth/);
  });

  it("uses a backwards fill so entrance motion leaves no transform behind", () => {
    // Sticky reading passages (AGENTS.md) must keep working; entrance motion
    // uses a 'backwards' fill so no transform is left behind after it ends.
    const layer = read("src/premium-light.css");
    expect(layer).toContain('animation: premium-rise');
    expect(layer).toMatch(/premium-rise 460ms var\(--premium-ease\) backwards/);
  });
});
