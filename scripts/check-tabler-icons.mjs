// Run in a folder where `npm install` has been done: node scripts/check-tabler-icons.mjs
// Lists every icon name in src/components/icons.tsx that the Tabler package does not export.
import { readFileSync } from "node:fs";
import * as tabler from "@tabler/icons-react";

const source = readFileSync(new URL("../src/components/icons.tsx", import.meta.url), "utf8");
const names = [...source.matchAll(/(Icon\w+)\s+as\s+\w+/g)].map(m => m[1]);
const missing = [...new Set(names)].filter(name => !(name in tabler));
console.log(`Checked ${new Set(names).size} Tabler names.`);
console.log(missing.length ? `Missing: ${missing.join(", ")}` : "All names exist.");
