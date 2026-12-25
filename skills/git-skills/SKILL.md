---
name: git-skills
description: >-
  Automates end-to-end Git feature and development branch pipelines including
  stack-aware pre-push verification gates (lint, tsc, build, saved API script),
  conventional Markdown commit logging (docs/commit-messages/commit-message.md),
  merging into development, pushing to remote, and post-push changelog archival.
  Triggers on /git-skills, 'dev:push', 'merge:dev', 'feature:push', or pushing
  DONE MVP and MLP milestones.
---

# Git Skills: Automated Branch Gate, Merge & Changelog Pipeline (Phase 5 & 6)

Standardized, cross-platform (Windows, Linux, macOS) automation pipeline for testing, committing with Markdown release notes, merging into `development`, pushing to remote, and archiving commit logs after pushing **`DONE MVP`** or **`MLP`** milestones.

## Summary Mode (`/git-skills summary`)
If the user invokes `/git-skills summary` (or asks for a summary/help of this skill), **do NOT run Git commands, merge branches, or push anything**. Reply concisely with this overview:
- **Command:** `/git-skills` (also triggered by `dev:push`, `merge:dev`, `feature:push`)
- **Phase & Session Rule:** Phase 5 (`DONE MVP` Push) & Phase 6 (MLP Releases) — Milestone push
- **Purpose:** Automates stack-aware pre-push verification gates (`run-gates.mjs`), Markdown commit logging (`git commit -F`), merging into `development`, remote pushing, and post-push changelog archival (`archive-log.mjs`) across Windows and Linux/macOS.
- **Inputs -> Outputs:** Verified local branch + `docs/commit-messages/commit-message.md` -> Tested, committed, archived, and pushed remote branch
- **Key Gates:** Halts immediately if any verification gate fails; never pushes directly to `main` or `production`; never stages `.env` secrets.
- **Example Usage:** `/git-skills dev:push` or `/git-skills merge:dev`
- **Next Skill in Flow:** Phase 6 MLP polish (`/design-taste-frontend` + `/api-curl-verifier`)

---

## Quick Command Triggers

| Trigger | Active Branch | Automated Pipeline | Final State |
| :--- | :--- | :--- | :--- |
| **`dev:push`** | `development` | 1. Verify branch is `development`<br>2. Run stack-aware verification gates<br>3. Stage & commit via `docs/commit-messages/commit-message.md`<br>4. Archive commit log & commit rollover<br>5. Push to `origin development` | Clean `development` tree, verified, logged & pushed |
| **`merge:dev`** | `feature/*` or `fix/*` | 1. Verify not on protected branch<br>2. Run stack-aware verification gates<br>3. Pull `development` & merge feature branch<br>4. Stage & commit via Markdown notes<br>5. Push `origin development`, archive log & push rollover<br>6. Delete local feature branch | On `development`, merged, pushed, archived & cleaned up |
| **`feature:push`** | `feature/*` or `fix/*` | 1. Verify on feature/fix branch<br>2. Run stack-aware verification gates<br>3. Generate/verify `docs/commit-messages/commit-message.md`<br>4. Commit, archive log & push `-u origin <branch>`<br>5. Switch back to `development` & delete local branch | Feature branch pushed to remote; back on `development` |

## Cross-Platform Helper Scripts
Bundled zero-dependency Node ESM helpers (work identically on Windows, Linux, and macOS):
- [scripts/run-gates.mjs](./scripts/run-gates.mjs) — Auto-detects `package.json` (`lint`, `typecheck`/`tsc`, `build`), `Cargo.toml` (`cargo check`/`test`), and optional saved API script (`scripts/verify-api.mjs`); exits non-zero immediately if any gate fails.
- [scripts/archive-log.mjs](./scripts/archive-log.mjs) — Archives `docs/commit-messages/commit-message.md` into `commit-message(pushed-YYYY-MM-DD-batchN).md` and initializes a fresh active file.

---

## Directory Requirement

```text
<project-root>/
└── docs/
    └── commit-messages/
        ├── commit-message.md                           # Active draft for upcoming commit
        ├── commit-message(pushed-YYYY-MM-DD-batch1).md # Archived after remote push
        └── commit-message(pushed-YYYY-MM-DD-batch2).md
```

> Ensure `.gitignore` does **not** ignore `docs/commit-messages/commit-message.md` (use `/commit-message.md` if ignoring a root draft), and **does** ignore `.env` and temporary `cookies-*.txt` files.

---

## Pre-Push Stack-Aware Verification Gate (Mandatory)

Before **any** commit, merge, or push, run all applicable checks for the repository (or execute [scripts/run-gates.mjs](./scripts/run-gates.mjs)):
1. **Linter:** `npm run lint` / `OXlint` / `ESLint`
2. **Type-Check:** `npm run typecheck` or `npx tsc --noEmit` (when `tsconfig.json` exists)
3. **Production Build:** `npm run build` (when defined in `package.json`)
4. **Rust / Tauri (only if `Cargo.toml` or `src-tauri/Cargo.toml` exists):** `cargo check` & `cargo test`
5. **SDD API Regression Script (when server is running or requested):** `node scripts/verify-api.mjs`

**Hard Halt Rule:** If **any** gate fails, **STOP immediately**. Report the exact failure and do not commit or push broken code.

---

## Workflow 1: `dev:push` (Direct on `development`)
1. Confirm branch is `development` (`git branch --show-current`). If on a feature branch, advise using `merge:dev`.
2. Run the mandatory verification gates (`lint` + `tsc` + `build` + applicable tests).
3. Ensure `docs/commit-messages/commit-message.md` exists and contains conventional release notes matching the diff (generate them if empty).
4. Stage & commit:
   ```bash
   git status
   git add .
   git commit -F docs/commit-messages/commit-message.md
   ```
5. Run archival rollover (`node <skill-dir>/scripts/archive-log.mjs`), then commit the archived log:
   ```bash
   git add docs/commit-messages/
   git commit -m "docs: archive pushed commit log"
   ```
6. Push to remote:
   ```bash
   git push origin development
   ```

---

## Workflow 2: `merge:dev` (Feature Branch -> `development`)
1. Confirm active branch (`git branch --show-current`) is **not** `development`, `main`, or `production`.
2. Run the mandatory verification gates on the feature branch. Halt on any failure.
3. Sync `development` and merge:
   ```bash
   git checkout development
   git pull origin development
   git merge <feature-branch>
   ```
   *(If merge conflicts arise, pause and resolve with the developer before continuing.)*
4. Ensure `docs/commit-messages/commit-message.md` accurately summarizes the merged feature, then commit (if uncommitted merge/notes exist):
   ```bash
   git add .
   git commit -F docs/commit-messages/commit-message.md
   ```
5. Push `origin development`, run archival rollover (`node <skill-dir>/scripts/archive-log.mjs`), commit & push the archive log:
   ```bash
   git push origin development
   git add docs/commit-messages/
   git commit -m "docs: archive pushed commit log"
   git push origin development
   ```
6. Clean up the merged local feature branch:
   ```bash
   git branch -d <feature-branch>
   ```

---

## Workflow 3: `feature:push` (Push Feature Branch & Return to `development`)
1. Confirm active branch is a `feature/*` or `fix/*` branch.
2. Run the mandatory verification gates. Halt on any failure.
3. Inspect `git status` and `git diff`, write conventional notes to `docs/commit-messages/commit-message.md`, stage, and commit:
   ```bash
   git add .
   git commit -F docs/commit-messages/commit-message.md
   ```
4. Archive the commit log (`node <skill-dir>/scripts/archive-log.mjs`) and commit the rollover.
5. Push remote feature branch, switch back to `development`, and remove local branch:
   ```bash
   git push -u origin <feature-branch>
   git checkout development
   git pull origin development
   git branch -d <feature-branch>
   ```

---

## Safety Guardrails
- **Never push directly to `main` or `production`** via `git-skills`; use `/git-workflow` promotion gates for staging & release tags.
- **Never commit `.env`, credentials, or temporary test files.** Inspect `git status` before `git add .`.
- **Never skip failing tests or suppress errors** to force a push green.
