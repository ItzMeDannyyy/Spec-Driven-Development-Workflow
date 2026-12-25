#!/usr/bin/env node
/**
 * Cross-platform stack-aware verification gate runner (Windows / Linux / macOS).
 * Auto-detects Node/TypeScript (package.json), Rust/Tauri (Cargo.toml), and
 * optionally runs scripts/verify-api.mjs when --with-api is passed.
 * Exits 0 if all detected gates pass, non-zero immediately on failure.
 */

import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const cwd = process.cwd();
const withApi = process.argv.includes("--with-api");

function run(label, cmd, args) {
  console.log(`\n==> [GATE] ${label}: ${cmd} ${args.join(" ")}`);
  const res = spawnSync(cmd, args, {
    cwd,
    stdio: "inherit",
    shell: process.platform === "win32",
  });
  if (res.status !== 0) {
    console.error(`\n[HALT] Gate failed: ${label} (exit code ${res.status})`);
    process.exit(res.status || 1);
  }
  console.log(`[PASS] ${label}`);
}

const pkgPath = path.join(cwd, "package.json");
if (fs.existsSync(pkgPath)) {
  const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
  const scripts = pkg.scripts || {};

  if (scripts.lint) run("Lint", "npm", ["run", "lint"]);
  if (scripts.typecheck) {
    run("Type-check", "npm", ["run", "typecheck"]);
  } else if (fs.existsSync(path.join(cwd, "tsconfig.json"))) {
    run("Type-check (tsc)", "npx", ["tsc", "--noEmit"]);
  }
  if (scripts.build) run("Production Build", "npm", ["run", "build"]);
  if (scripts.test) run("Tests", "npm", ["test"]);
}

for (const cargoRel of ["Cargo.toml", path.join("src-tauri", "Cargo.toml")]) {
  const cargoPath = path.join(cwd, cargoRel);
  if (fs.existsSync(cargoPath)) {
    run(`Cargo Check (${cargoRel})`, "cargo", ["check", "--manifest-path", cargoRel]);
    run(`Cargo Test (${cargoRel})`, "cargo", ["test", "--manifest-path", cargoRel]);
  }
}

const apiScript = path.join(cwd, "scripts", "verify-api.mjs");
if (withApi && fs.existsSync(apiScript)) {
  run("API Regression Script", "node", ["scripts/verify-api.mjs"]);
}

console.log("\nAll detected pre-push verification gates PASSED.");
