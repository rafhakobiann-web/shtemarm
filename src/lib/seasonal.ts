/**
 * The Christmas season runs from 1 December through 6 January, inclusive,
 * in Armenia's time zone. 6 January is Armenian Christmas (Surb Tsnund).
 */
export function isChristmasSeason(now: Date = new Date()): boolean {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Yerevan",
    month: "numeric",
    day: "numeric",
  }).formatToParts(now);
  const month = Number(parts.find((part) => part.type === "month")?.value);
  const day = Number(parts.find((part) => part.type === "day")?.value);
  return month === 12 || (month === 1 && day <= 6);
}
