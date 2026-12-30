import { describe, expect, it } from "vitest";
import { holidayTarget } from "@/components/HolidayCountdown";

// Yerevan is UTC+4, so local midnight is 20:00 UTC on the day before.
const yerevan = (iso: string) => Date.parse(iso);

describe("holiday countdown target", () => {
  it("counts down to New Year before 1 January", () => {
    const target = holidayTarget(yerevan("2026-12-30T23:30:00+04:00"));
    expect(target).toMatchObject({ kind: "newYear", year: 2027 });
    expect(target.at).toBe(yerevan("2027-01-01T00:00:00+04:00"));
  });

  it("switches to Armenian Christmas (6 January) after New Year", () => {
    const target = holidayTarget(yerevan("2027-01-03T10:00:00+04:00"));
    expect(target).toMatchObject({ kind: "christmas", year: 2027 });
    expect(target.at).toBe(yerevan("2027-01-06T00:00:00+04:00"));
  });

  it("returns to the next New Year after 6 January", () => {
    const target = holidayTarget(yerevan("2027-01-07T08:00:00+04:00"));
    expect(target).toMatchObject({ kind: "newYear", year: 2028 });
  });
});
