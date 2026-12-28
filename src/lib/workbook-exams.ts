import { buildExam, loadBook, type Book, type Unit } from "@/lib/books";
import { historyBookEntries, selectHistoryUnits, type HistoryEntry } from "@/lib/history";

export type WorkbookSubject = "english" | "armenian";
export const WORKBOOK_SOURCES: Record<WorkbookSubject, readonly number[]> = {
  english: [1, 2, 3],
  armenian: [41, 42, 43, 44],
};

export async function loadWorkbookSources(subject: WorkbookSubject): Promise<Book[]> {
  // Normalise the id: the Armenian volumes 2–4 store a string id in their JSON,
  // while exam sources are keyed by the numeric book id.
  return Promise.all(
    WORKBOOK_SOURCES[subject].map(async (id) => ({ ...(await loadBook(id)), id })),
  );
}

export function workbookEntries(books: readonly Book[]): HistoryEntry[] {
  return books.flatMap((book) => historyBookEntries(book, book.id));
}

export function makeWorkbookExam(
  books: readonly Book[],
  subject: WorkbookSubject,
  source: string,
  mode: "full" | "custom",
  pool: HistoryEntry[],
  count: number,
  random: boolean,
): { units: Unit[]; bookId: number } {
  if (mode === "custom") {
    return {
      units: selectHistoryUnits(pool, count, random),
      bookId: source === "all" ? 0 : Number(source),
    };
  }
  // Choose one actual book for a full exam; do not mix sections from different
  // books and accidentally break passage/section quotas.
  const choices = books.filter((book) => source === "all" || String(book.id) === source);
  if (!choices.length) throw new Error("Քննության համար հասանելի շտեմարան չկա։");
  const selected = random ? choices[Math.floor(Math.random() * choices.length)] : choices[0];
  if (subject === "armenian") {
    // Official 2027 Armenian exam = 70 TASKS worth 80 points. The practice
    // banks lack the mandatory six-claim bundles, so this is explicitly a
    // 70-task PRACTICE set (70 achievable points), never a fake GTC-compliant
    // 80-point exam. A full set is always built from one source bank.
    const pool = workbookEntries([selected]);
    return { units: selectHistoryUnits(pool, 70, random), bookId: selected.id };
  }
  const items = buildExam(selected, selected.id);
  return {
    units: items.map(({ unit }) => ({ ...unit, id: `exam-${selected.id}:${unit.id}` })),
    bookId: selected.id,
  };
}
