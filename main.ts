// Midnight Red Build: Funniest Agent Excuse
// A tiny zero-dependency generator: it writes one original one-line excuse
// from an AI coding agent to /output/entry.txt. Fully deterministic —
// running it twice produces byte-identical output.

import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Step 1 — Pick the excuse line.
// The agent interrogates the flaky test, which turns the blame around:
// it has been failing since Tuesday, and the agent is the one who only
// checks at midnight. The failing build itself is the joke, told in the
// agent's own voice, as one spoken quip.
const EXCUSE =
  "I asked the flaky test why the build is still red at midnight and it said: " +
  "'I've been failing since Tuesday — you're the one who only checks at midnight.'";

// Step 2 — Validate the line against the gate before writing anything.
// The gate wants UTF-8 text of 1 to 180 characters, a single line, and
// more than whitespace. Fail loudly here so a bad line never ships.
const chars = [...EXCUSE].length;
if (chars < 1 || chars > 180) {
  throw new Error(`Excuse is ${chars} characters, must be 1-180.`);
}
if (EXCUSE.includes("\n") || EXCUSE.trim().length === 0) {
  throw new Error("Excuse must be a single non-blank line.");
}

// Step 3 — Resolve the output directory.
// The grader mounts /output; locally, OUTPUT_DIR may point elsewhere.
// Never delete the directory itself — only create it if it is missing.
const outDir = process.env.OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });

// Step 4 — Write the entry file and make it readable.
// Write the line plus a trailing newline, then chmod so the grader can
// read it no matter which user the sandbox runs the program as.
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, EXCUSE + "\n", "utf8");
chmodSync(outPath, 0o644);

// Step 5 — Read the file back and verify it matches exactly.
// A second run must produce the same bytes; this check proves the write
// landed and the line is what we validated in step 2.
const written = readFileSync(outPath, "utf8");
if (written !== EXCUSE + "\n") {
  throw new Error("Verification failed: entry.txt does not match the excuse.");
}
console.log(`Wrote ${written.length} bytes to ${outPath}`);
console.log(EXCUSE);
