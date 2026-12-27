/**
 * Seasons use Armenia's time zone (Asia/Yerevan).
 *
 * - Winter theme (snow, winter banner): 1 December through the end of February.
 * - Christmas (tree and songs): 1 December through 6 January, inclusive.
 *   6 January is Armenian Christmas (Surb Tsnund).
 */
function armeniaMonthAndDay(now: Date): { month: number; day: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Yerevan",
    month: "numeric",
    day: "numeric",
  }).formatToParts(now);
  return {
    month: Number(parts.find((part) => part.type === "month")?.value),
    day: Number(parts.find((part) => part.type === "day")?.value),
  };
}

export function isWinterSeason(now: Date = new Date()): boolean {
  const { month } = armeniaMonthAndDay(now);
  return month === 12 || month === 1 || month === 2;
}

export function isChristmasSeason(now: Date = new Date()): boolean {
  const { month, day } = armeniaMonthAndDay(now);
  return month === 12 || (month === 1 && day <= 6);
}
