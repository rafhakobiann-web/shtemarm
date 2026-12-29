import { describe, expect, it } from "vitest";
import { DEFAULT_APPEARANCE, normalizeAppearance } from "./theme";

describe("surface selection", () => {
  it("preserves the current default for new users", () => {
    expect(DEFAULT_APPEARANCE.surface).toBe("shtemtheme");
    expect(normalizeAppearance(null).surface).toBe("shtemtheme");
  });
  it("moves an unknown saved theme to the default", () => {
    expect(normalizeAppearance({ surface: "shtemtheme", mode: "dark" })).toMatchObject({
      surface: "shtemtheme", mode: "dark",
    });
  });
  it("rejects unknown surface names", () => {
    expect(normalizeAppearance({ surface: "made-up" }).surface).toBe("shtemtheme");
  });
  it("keeps existing Classic and Academy choices", () => {
    expect(normalizeAppearance({ surface: "classic" }).surface).toBe("classic");
    expect(normalizeAppearance({ surface: "soft" }).surface).toBe("soft");
  });
});
