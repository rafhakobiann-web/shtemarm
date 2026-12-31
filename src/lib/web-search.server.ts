// Web search for the AI teacher, backed by Tavily (free plan: 1,000 credits a month, no card).
// An advanced search costs two credits and returns more precise passages; the caps count credits.
// Counters live in this server instance, so they are a safety net for a free budget, not an exact
// billing meter: check the Tavily dashboard too.
const CREDITS_PER_SEARCH = 2;

export type WebSource = { title: string; url: string };
export type WebSearchOutcome =
  | { ok: true; sources: WebSource[]; context: string }
  | { ok: false; reason: "disabled" | "limit" | "failed" };

const state = { day: "", today: 0, month: "", monthly: 0 };

const dailyLimit = () => Number(process.env["TAVILY_DAILY_LIMIT"]) || 60; // credits per day
const monthlyLimit = () => Number(process.env["TAVILY_MONTHLY_LIMIT"]) || 900; // credits; headroom under 1,000

function rollCounters(now = new Date()) {
  const day = now.toISOString().slice(0, 10);
  const month = day.slice(0, 7);
  if (state.day !== day) { state.day = day; state.today = 0; }
  if (state.month !== month) { state.month = month; state.monthly = 0; }
}

export type WebStatusReason = "ok" | "no-key" | "limit";

export function webSearchStatus(): { enabled: boolean; reason: WebStatusReason } {
  rollCounters();
  if (!process.env["TAVILY_API_KEY"]) return { enabled: false, reason: "no-key" };
  const remainingToday = dailyLimit() - state.today;
  const remainingMonth = monthlyLimit() - state.monthly;
  if (remainingToday < CREDITS_PER_SEARCH || remainingMonth < CREDITS_PER_SEARCH) return { enabled: false, reason: "limit" };
  return { enabled: true, reason: "ok" };
}

export async function searchWeb(query: string): Promise<WebSearchOutcome> {
  const key = process.env["TAVILY_API_KEY"];
  if (!key) return { ok: false, reason: "disabled" };
  rollCounters();
  if (state.today + CREDITS_PER_SEARCH > dailyLimit() || state.monthly + CREDITS_PER_SEARCH > monthlyLimit()) return { ok: false, reason: "limit" };
  // Reserve before the call so parallel requests cannot overspend the budget.
  state.today += CREDITS_PER_SEARCH;
  state.monthly += CREDITS_PER_SEARCH;
  try {
    const res = await fetch("https://api.tavily.com/search", {
      method: "POST",
      signal: AbortSignal.timeout(10000),
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ query: query.slice(0, 400), search_depth: "advanced", max_results: 5, include_answer: false }),
    });
    if (!res.ok) return { ok: false, reason: "failed" };
    const json = (await res.json()) as { results?: { title?: string; url?: string; content?: string }[] };
    const items = (json.results ?? []).filter(r => r.url && /^https?:\/\//.test(r.url)).slice(0, 5);
    if (items.length === 0) return { ok: false, reason: "failed" };
    const sources = items.map(r => ({ title: (r.title ?? r.url ?? "").slice(0, 160), url: r.url! }));
    const context = items
      .map((r, i) => `[${i + 1}] ${(r.title ?? "").slice(0, 160)} (${r.url})\n${(r.content ?? "").slice(0, 1500)}`)
      .join("\n\n");
    return { ok: true, sources, context };
  } catch {
    return { ok: false, reason: "failed" };
  }
}
