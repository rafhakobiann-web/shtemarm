import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

// Adds a new "Updates" entry for every major change merged to the branch since the
// last run. Non-major commits are skipped, and the state file records the new HEAD.
const ROUTE = "src/routes/changelog.tsx";
const NOTES = "CHANGELOG.md";
const STATE = "scripts/changelog-state.json";
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const SKIP = /^(chore\(updates\)|Update Updates|Update changelog|Revert)/i;
const MINOR = /^(chore|docs|test|style|ci|build|format|merge branch)\b/i;
const MERGE_PR = /^Merge pull request #\d+ from [^/]+\/(.+)$/;
const MERGE_BRANCH = /^Merge branch\b/i;
const AUTO_BRANCH = /^(?:freebuff\/[0-9a-f]{8,}|[0-9a-f]{8,})$/i;

/** Turn a PR branch name (feat/settings-search) into a readable title. */
function readableMergeTitle(subject) {
  const match = subject.match(MERGE_PR);
  if (!match) return null;
  const branch = match[1];
  if (AUTO_BRANCH.test(branch)) return null;
  const words = branch
    .replace(/^(?:feat|fix|chore|refactor|docs|style|test|perf|ci|build)\//i, "")
    .replace(/[-_/]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!words) return null;
  return words.charAt(0).toUpperCase() + words.slice(1);
}

function git(args) {
  return execFileSync("git", args, { encoding: "utf8" }).trim();
}
function readState() {
  try {
    return JSON.parse(readFileSync(STATE, "utf8"));
  } catch {
    return {};
  }
}
function writeState(sha) {
  writeFileSync(STATE, JSON.stringify({ lastCommit: sha }, null, 2) + "\n");
}
function formatDate(iso) {
  const date = new Date(iso);
  return `${MONTHS[date.getUTCMonth()]} ${date.getUTCDate()}, ${date.getUTCFullYear()}`;
}
function cleanLine(line) {
  return line
    .replace(/^[-*]\s+/, "")
    .replace(/`/g, "")
    .replace(/\*\*/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
function routeEntry(entry) {
  const items = entry.items
    .map((item) => `      { emoji: ${JSON.stringify("✨")}, en: ${JSON.stringify(item)}, hy: ${JSON.stringify(item)}, ru: ${JSON.stringify(item)} },`)
    .join("\n");
  return `  {
    date: ${JSON.stringify(entry.date)},
    label: ${JSON.stringify(entry.title)},
    title: ${JSON.stringify(entry.title)},
    titleHy: ${JSON.stringify(entry.title)},
    titleRu: ${JSON.stringify(entry.title)},
    icon: Sparkles,
    tone: "bg-primary/10 text-primary",
    items: [
${items}
    ],
  },
`;
}
function markdownEntry(entry) {
  const items = entry.items.map((item) => `- ✨ ${item}`).join("\n");
  return `## 🟣 ${entry.date} — ${entry.title}\n${items}\n\n`;
}

const head = git(["rev-parse", "HEAD"]);
const state = readState();
if (!state.lastCommit) {
  writeState(head);
  console.log(`Updates: state set to ${head.slice(0, 7)}; future major changes will be added.`);
  process.exit(0);
}
if (state.lastCommit === head) {
  console.log("Updates: no new commits.");
  process.exit(0);
}

const raw = git(["log", "--first-parent", "--reverse", "--format=%H%x1f%aI%x1f%s%x1f%b%x1e", `${state.lastCommit}..HEAD`]);
const commits = raw
  .split("\x1e")
  .map((block) => block.trim())
  .filter(Boolean)
  .map((block) => {
    const [sha, date, subject, body] = block.split("\x1f");
    const isMerge = MERGE_PR.test(subject) || MERGE_BRANCH.test(subject);
    return {
      sha,
      date,
      subject: readableMergeTitle(subject) ?? subject,
      body: body ?? "",
      skip: isMerge && !readableMergeTitle(subject),
    };
  });
const major = commits.filter((commit) =>
  !commit.skip &&
  !SKIP.test(commit.subject) &&
  !MINOR.test(commit.subject) &&
  !MERGE_BRANCH.test(commit.subject) &&
  commit.subject.length > 8
);
if (major.length === 0) {
  writeState(head);
  console.log(`Updates: ${commits.length} non-major commit(s), nothing to add.`);
  process.exit(0);
}

const entries = major.map((commit) => {
  const title = commit.subject.replace(/\s*\(#\d+\)\s*$/, "").trim();
  const bullets = commit.body
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => /^[-*]\s+/.test(line))
    .map(cleanLine)
    .filter((line) => line.length > 3 && !/^generated with/i.test(line))
    .slice(0, 6);
  return {
    date: formatDate(commit.date),
    title,
    items: bullets.length ? bullets : [title],
  };
});
// Newest first for both outputs.
entries.reverse();

const route = readFileSync(ROUTE, "utf8");
const marker = "const updates = [\n";
if (!route.includes(marker)) {
  throw new Error(`Cannot find "${marker.trim()}" in ${ROUTE}`);
}
const updatedRoute = route.replace(marker, marker + entries.map(routeEntry).join(""));
writeFileSync(ROUTE, updatedRoute);

const notes = readFileSync(NOTES, "utf8");
const firstHeading = notes.search(/^## /m);
if (firstHeading < 0) throw new Error(`No "## " heading found in ${NOTES}`);
const updatedNotes = notes.slice(0, firstHeading) + entries.map(markdownEntry).join("") + notes.slice(firstHeading);
writeFileSync(NOTES, updatedNotes);

writeState(head);
console.log(`Updates: added ${entries.length} entr${entries.length === 1 ? "y" : "ies"} for ${major.length} major change(s).`);
