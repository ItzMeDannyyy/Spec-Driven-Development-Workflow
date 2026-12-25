#!/usr/bin/env node
/**
 * Cross-platform commit-message archival rollover (Windows / Linux / macOS).
 * Renames docs/commit-messages/commit-message.md ->
 *   docs/commit-messages/commit-message(pushed-YYYY-MM-DD-batchN).md
 * and creates a fresh empty docs/commit-messages/commit-message.md.
 */

import fs from "node:fs";
import path from "node:path";

const logDir = path.resolve(process.cwd(), "docs", "commit-messages");
const activeFile = path.join(logDir, "commit-message.md");

fs.mkdirSync(logDir, { recursive: true });

if (!fs.existsSync(activeFile)) {
  console.error(`Active commit message file not found: ${activeFile}`);
  process.exit(1);
}

const content = fs.readFileSync(activeFile, "utf8").trim();
if (!content) {
  console.error("Active commit-message.md is empty; nothing to archive.");
  process.exit(1);
}

const now = new Date();
const yyyy = now.getFullYear();
const mm = String(now.getMonth() + 1).padStart(2, "0");
const dd = String(now.getDate()).padStart(2, "0");
const today = `${yyyy}-${mm}-${dd}`;

const prefix = `commit-message(pushed-${today}`;
const existingCount = fs
  .readdirSync(logDir)
  .filter((name) => name.startsWith(prefix) && name.endsWith(".md")).length;

const batch = existingCount + 1;
const archivedName = `commit-message(pushed-${today}-batch${batch}).md`;
const archivedPath = path.join(logDir, archivedName);

fs.renameSync(activeFile, archivedPath);
fs.writeFileSync(activeFile, "", "utf8");

console.log(`Archived -> docs/commit-messages/${archivedName}`);
console.log("Reset clean -> docs/commit-messages/commit-message.md");
