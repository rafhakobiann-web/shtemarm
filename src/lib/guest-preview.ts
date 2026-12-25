import type { Unit } from "./books";

/** Workbook tasks and their printed answer keys are public learning material.
 * Accounts protect student progress and account-only services, not these books.
 * Keep every source task intact, including reading passages and progress IDs.
 */
export function publicLearningUnits(units: Unit[]): Unit[] {
  return units;
}
