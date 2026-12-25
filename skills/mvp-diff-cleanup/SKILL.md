---
name: mvp-diff-cleanup
description: >-
  Use in Phase 5 (Final MVP Verification & Cleanup) of the Spec-Driven
  Development (SDD) workflow in a fresh AI session to audit the full git diff
  against SPEC.md, remove dead code, debug logs, and hacky workarounds, enforce
  zero lint/type suppressions, and run mandatory post-cleanup re-verification
  (lint + tsc + production build + saved API script) before pushing DONE MVP.
---

# MVP Diff Cleanup (Phase 5 — Fresh Session Gate)

Perform a disciplined, unbiased cleanup pass on the full MVP diff before pushing **`DONE MVP`** so your **Phase 6 (MLP)** builds on a spotless, verified foundation — then **prove** cleanup introduced zero regressions by re-running static checks, production build, and the saved API regression script.

## When to Activate
- In **Phase 5**, after initial `tsc` + production `build` + `/api-curl-verifier` + live UI testing and minor tweaks have passed.
- Whenever the user invokes `/mvp-diff-cleanup` or asks for a fresh-session diff review and cleanup before pushing a milestone.

## Reference Files
- **Cleanup Report Template:** [resources/CLEANUP_REPORT.template.md](./resources/CLEANUP_REPORT.template.md)
- **Gold-Standard Example:** [examples/todo-alarm-diff-cleanup.md](./examples/todo-alarm-diff-cleanup.md)

---

## Summary Mode (`/mvp-diff-cleanup summary`)
If the user invokes `/mvp-diff-cleanup summary` (or asks for a summary/help of this skill), **do NOT edit code or run cleanup commands**. Reply concisely with this overview:
- **Command:** `/mvp-diff-cleanup`
- **Phase & Session Rule:** Phase 5 (Final MVP Cleanup Gate) — **Fresh AI Session** (or isolated subagent)
- **Purpose:** Audits the full MVP `git diff` against `SPEC.md` to strip dead code, debug logs, temp files, and banned `any`/`@ts-ignore`/`eslint-disable` shortcuts, then enforces mandatory post-cleanup re-verification across all 4 gates.
- **Inputs -> Outputs:** Full MVP `git diff` + `SPEC.md` -> Clean codebase + Cleanup & Post-Cleanup Verification Report
- **Key Gates:** Zero new features or scope creep; mandatory re-run of `lint` + `tsc` + production `build` + `node scripts/verify-api.mjs` (exit `0`) after cleanup.
- **Example Usage:** `/mvp-diff-cleanup Review the full MVP git diff against SPEC.md, clean up leftover logs/dead code, and re-verify all 4 gates.`
- **Next Skill in Flow:** `/git-skills` (`dev:push` or `merge:dev` to push `DONE MVP`)

---

## Fresh-Session Isolation Rule
- This skill is designed to run in a **fresh AI session** so the reviewer is not anchored to quick workarounds made while fixing bugs in Phase 4/5.
- If invoked inside the same session that implemented the tweaks, delegate the initial read-only diff audit to a fresh `research` subagent (or inspect `git diff` and `SPEC.md` from scratch with strict skepticism).

---

## Procedure

### 1. Gather Scope & Inspect Diff
1. Read `SPEC.md` (API Route Table, DB Schema, Guardrails) to establish the ground-truth contract.
2. Inspect the full diff of the MVP milestone (or slice batch):
   ```bash
   git status
   git diff --stat
   git log --oneline -n 15
   ```
   Review modified source files and any untracked artifacts.

### 2. Audit Across 6 Cleanup Dimensions
Scan the diff strictly for hygiene, safety, and shortcut issues — **do NOT add new features or redesign architecture**:

1. **Dead Code & Leftovers:** Unused imports, unreachable branches, commented-out code blocks, obsolete mock arrays, or orphaned helper files.
2. **Debug Logs & Temp Artifacts:** Stray `console.log`, `console.debug`, `print()`, temporary test scripts, leftover `cookies-*.txt`, or `payload.json` files.
3. **Banned Shortcuts & Suppressions:** Any `any`, `@ts-ignore`, `@ts-expect-error`, `eslint-disable`, `oxlint-disable`, or weakened validation checks introduced during tweak loops — replace with real type-safe fixes.
4. **Security & AuthZ Regression Check:** Confirm `.env` is gitignored, zero hardcoded secrets exist, sensitive fields (e.g., `password_hash`) never serialize into API responses, and `user_id` ownership checks remain intact on every protected query.
5. **UI Hygiene Check:** Confirm zero raw Unicode emojis slipped into UI files during quick tweaks (all icons via Lucide).
6. **Spec Synchronization:** Confirm `SPEC.md` still accurately reflects the final routes, payloads, and schema (update `SPEC.md` if minor tweaks adjusted a contract).

### 3. Present Findings & Apply Cleanup
- For **strictly mechanical, behavior-preserving cleanups** (removing stray `console.log`, unused imports, temp files, dead commented blocks), apply cleanly and list every edit in the report.
- For **behavioral or structural refactors** (e.g., rewriting a hacky workaround or fixing a missing ownership check), list them clearly and confirm with the developer if any change could alter expected behavior.
- Respect the **2–3 retry circuit breaker**: never spiral into broad rewrites during cleanup.

### 4. Mandatory Post-Cleanup Re-Verification Gate
Cleanup refactors can accidentally delete a needed import or break an edge case. **Never declare cleanup done until ALL four gates pass fresh after the final edit:**

1. **Linter:** `OXlint` or `ESLint` passes with zero errors and zero new suppressions.
2. **Strict Type-Check:** `tsc --noEmit` passes with zero errors.
3. **Production Build:** Full production `build` (backend + frontend) succeeds cleanly.
4. **Saved API Regression Script:** Execute the saved Phase 5 script (e.g., `node scripts/verify-api.mjs` or `scripts/verify-api.ps1` via `/api-curl-verifier`) and confirm **exit code `0`** (all happy + negative cases pass).

If any gate fails, fix the regression and re-run **all four gates** until green.

### 5. Output Report & `DONE MVP` Handoff
Output the completed report following [resources/CLEANUP_REPORT.template.md](./resources/CLEANUP_REPORT.template.md).

Verify every checklist item:
- [ ] Reviewed full diff in a fresh session (or isolated subagent) against `SPEC.md`.
- [ ] Zero debug logs, dead code, temp files, or lint/type suppressions remain.
- [ ] Zero new features or scope creep introduced during cleanup.
- [ ] Post-cleanup `lint` + `tsc` + production `build` + saved API regression script all executed and exited `0`.

End with the milestone handoff:
> **Post-cleanup verification is 100% green.** Invoke **`/git-skills`** (`dev:push` or `merge:dev`) to commit, archive release notes, and push **`DONE MVP`** — then proceed to **Phase 6 (MLP & Feedback Loop)**.
