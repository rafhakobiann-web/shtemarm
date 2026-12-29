import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DEFAULT_APPEARANCE, normalizeAppearance } from "@/lib/theme";
import { translate } from "@/lib/lang";

const css = readFileSync("src/styles.css","utf8");
const home = readFileSync("src/routes/index.tsx","utf8");
const dashboard = readFileSync("src/routes/dashboard.tsx", "utf8");
const header = readFileSync("src/components/AppHeader.tsx","utf8");
const mobile = readFileSync("src/components/MobileNav.tsx","utf8");
const preferences = readFileSync("src/components/PersonalizationControls.tsx","utf8");

describe("Shtemarm Academy final design tokens",()=>{
  it("uses an accessible dark teal for the new learning identity",()=>{
    expect(css).toContain("--primary: oklch(0.465 0.079 183)");
    expect(css).toContain("--background: oklch(0.982 0.004 240)");
    expect(css).toContain("--primary-foreground: oklch(0.995 0.002 180)");
    expect(css).toContain("--ring: oklch(0.465 0.079 183)");
    expect(readFileSync("public/shtemarm-logo.svg","utf8")).toContain("#0B766B");
  });
  it("defaults to the calm solid theme and keeps accessibility options",()=>{
    expect(DEFAULT_APPEARANCE.surface).toBe("shtemtheme");
    expect(normalizeAppearance({surface:"soft"}).surface).toBe("soft");
    expect(preferences).toContain('["classic", "soft", "shtemtheme"]');
    expect(css).toContain("prefers-reduced-motion");
    expect(css).toContain("user-high-contrast");
  });
  it("provides navigable content rather than hiding existing questions or features",()=>{
    // The public landing and signed-in dashboard have separate navigation roles.
    expect(home).toContain('to="/auth"');
    for (const value of ["DashboardOverview", 'id="subjects"', 'to="/explore"', 'to="/study-tools"', "BOOKS"]) {
      expect(dashboard).toContain(value);
    }
    const explore = readFileSync("src/routes/explore.tsx","utf8");
    const tools = readFileSync("src/lib/study-tool-links.ts","utf8");
    for (const value of ['id="subjects"', 'id="exams"', 'id="tools"'])
      expect(explore).toContain(value);
    for (const value of ['to: "/mini-games"', 'to: "/math-handbook"', 'to: "/english-grammar"'])
      expect(tools).toContain(value);
    expect(header).toContain('to="/explore"');
    expect(header).toContain('to="/study-tools"');
  });
  it("keeps four stable study destinations visible on phones",()=>{
    expect(mobile).toContain("grid-cols-4");
    expect(mobile).toContain("min-h-16");
    expect(mobile).toContain('to: "/dashboard"');
    expect(mobile).toContain('to: "/explore"');
    expect(mobile).toContain('hash: "exams"');
    expect(mobile).toContain('to: "/study-tools"');
  });
  it("localizes new study dashboard copy in English and Russian",()=>{
    expect(translate("en","Սովորիր վստահ։ Պատրաստվիր խելացի։")).toBe("Learn with confidence. Prepare smarter.");
    expect(translate("ru","Սովորիր վստահ։ Պատրաստվիր խելացի։")).toBe("Учись уверенно. Готовься эффективнее.");
    expect(translate("ru","Գործիքներ")).toBe("Инструменты");
  });
});
