---
name: git-workflow
description: >-
  Standard Git branching, per-slice verification gates, Markdown-driven commit
  logging (docs/commit-messages/commit-message.md + git commit -F), post-push
  log archival, and release promotion workflow across Windows and Linux/macOS.
  Activate in Phase 4 (per-slice commits), Phase 5 (MVP push), and Phase 6
  (MLP releases).
---

# Git Workflow: Slice Checkpoints, Markdown Commit Logging & Promotion

Establishes the standardized cross-platform Git workflow for SDD v3 projects — governing feature/slice branches, pre-commit verification gates, structured Markdown commit notes in `docs/commit-messages/`, merging into `development`, archival rollover after pushing, and release promotion to `main` and `production`.

## When to Activate
- **Phase 4 (Per-Slice Checkpoint):** Committing Slice 0 (`bootstrap`) and every verified vertical slice (`Slice 1..n`) so each slice is a clean rollback point.
- **Phase 5 (`DONE MVP`):** Logging final MVP notes, committing clean post-cleanup state, pushing to `development`, and archiving commit logs.
- **Phase 6 (MLP & Releases):** Branching MLP enhancements and promoting milestones from `development` -> `main` -> `production`.

## Reference Files
- **Commit Message Template:** [resources/commit-template.md](./resources/commit-template.md)
- **Cross-Platform Cheatsheet (Windows & Linux/macOS):** [references/branching-cheatsheet.md](./references/branching-cheatsheet.md)

---

## Summary Mode (`/git-workflow summary`)
If the user invokes `/git-workflow summary` (or asks for a summary/help of this skill), **do NOT run Git commands or modify any files**. Reply concisely with this overview:
- **Command:** `/git-workflow`
- **Phase & Session Rule:** Phase 4 (Per-Slice Checkpoints), Phase 5 (`DONE MVP`), Phase 6 (Release Promotion) — Standard session
- **Purpose:** Standardizes feature/slice branching (`feature/*` -> `development` -> `main` -> `production`), mandatory pre-commit verification gates, structured Markdown commit notes (`docs/commit-messages/commit-message.md` with `git commit -F`), post-push archival rollover, and safe slice rollback.
- **Inputs -> Outputs:** Verified slice diff -> Clean conventional Git commit + archived Markdown changelog
- **Key Gates:** Never commits unverified slices or `.env`/temp files; never commits directly to `main` or `production`.
- **Example Usage:** `/git-workflow Slice 2 lint, tsc, curl, and live UI passed. Log commit notes and commit Slice 2 as a rollback checkpoint.`
- **Next Skill in Flow:** Next slice in `SPEC.md` or Phase 5 (`/api-curl-verifier` + `/mvp-diff-cleanup`)

---

## Branching & Promotion Flow

```text
[ feature/* or slice/* ] --(lint + tsc + curl + UI)--> [ local development ]
                                                                |
                                           (Log in docs/commit-messages/commit-message.md)
                                                                |
                                              (git commit -F & push origin development)
                                                                |
                                            (Archive to commit-message(pushed-...).md)
                                                                |
                                                                v
                                                          [    main    ] (Staging Gate)
                                                                |
                                                                v
                                                          [ production ] (Live Release + Tag)
```

---

## Required Directory Structure

```text
<project-root>/
└── docs/
    └── commit-messages/
        ├── commit-message.md                           # Active draft (stacked notes)
        ├── commit-message(pushed-YYYY-MM-DD-batch1).md # Archived after remote push
        └── commit-message(pushed-YYYY-MM-DD-batch2).md
```

Initialize if missing:
- **Linux / macOS:** `mkdir -p docs/commit-messages`
- **Windows (PowerShell):** `New-Item -Path "docs/commit-messages" -ItemType Directory -Force | Out-Null`

> Ensure `.gitignore` does **not** contain an unslashed `commit-message.md` rule that ignores `docs/commit-messages/commit-message.md`.

---

## Procedure

### 1. Branch Creation (Start of Feature or Slice Cycle)
Always branch off the latest `development` branch (or initialize `development` right after Slice 0 on a brand-new repo):
```bash
git checkout development
git pull origin development
git checkout -b feature/<slice-or-feature-name>
# For bugfixes: git checkout -b fix/<descriptive-name>
```

### 2. Mandatory Pre-Commit Verification Gate
Never commit an unverified slice. Before staging any commit:
1. Run linter (`OXlint` / `ESLint`) and strict type-check (`tsc --noEmit`).
2. Run production `build` (mandatory on Slice 0, Phase 5, and pre-push).
3. Verify backend routes via `/api-curl-verifier` (happy + >=1 negative error case) and perform live UI smoke testing where applicable.
4. Inspect `git status` and `.gitignore` to guarantee **zero `.env` secrets, cookie jars, or temporary artifacts** are staged.

### 3. Write Structured Markdown Commit Notes
Update `docs/commit-messages/commit-message.md` following [resources/commit-template.md](./resources/commit-template.md):
- **Line 1:** Conventional subject under 70 characters (e.g., `chore: slice 0 project bootstrap` or `feat(todos): slice 2-3 todo crud and ownership checks`).
- **Line 2:** Blank line.
- **Line 3+:** Concise bullets under `### Added`, `### Changed`, `### Fixed`, and `### Testing & Verification` (include the `lint`/`tsc`/`curl` evidence summary).

### 4. Commit Per-Slice Checkpoint (Rollback Safety)
Commit every completed slice cleanly so if a later slice hits the 2–3 retry circuit breaker, you can revert cleanly to the last passing slice:
```bash
git status
git add .
git commit -F docs/commit-messages/commit-message.md
```

### 5. Local Merge into `development` & Push
Once feature/slice branch work is verified:
```bash
git checkout development
git merge feature/<slice-or-feature-name>
git branch -d feature/<slice-or-feature-name>
git push origin development
```

### 6. Post-Push Archival Rollover (Windows & Linux/macOS)
Immediately after pushing to remote `development`, archive `commit-message.md` with today's date and batch number, then reset a clean active file:

**Linux / macOS (Bash):**
```bash
today=$(date +%Y-%m-%d)
existing=$(ls docs/commit-messages/commit-message\(pushed-"$today"*\).md 2>/dev/null | wc -l | tr -d ' ')
batch=$((existing + 1))
mv docs/commit-messages/commit-message.md "docs/commit-messages/commit-message(pushed-${today}-batch${batch}).md"
: > docs/commit-messages/commit-message.md
```

**Windows (PowerShell):**
```powershell
$today = Get-Date -Format "yyyy-MM-dd"
$existing = (Get-ChildItem -Path "docs/commit-messages/commit-message(pushed-$today*).md" -ErrorAction SilentlyContinue | Measure-Object).Count
$batch = $existing + 1
Rename-Item -Path "docs/commit-messages/commit-message.md" -NewName "commit-message(pushed-$today-batch$batch).md"
New-Item -Path "docs/commit-messages/commit-message.md" -ItemType File -Force | Out-Null
```

### 7. Release Promotion (`development` -> `main` -> `production`)
When an MVP or MLP milestone is complete and verified:
1. Merge `development` into `main` -> push -> validate in staging.
2. Merge `main` into `production` -> push -> tag release (`git tag -a v1.0.0 -m "Release v1.0.0"` -> `git push origin v1.0.0`).
See [references/branching-cheatsheet.md](./references/branching-cheatsheet.md) for full copy-paste commands.

---

## Safety Guardrails
- **Never commit directly to `main` or `production`** (except verified emergency hotfixes).
- **Never force-push (`git push --force`)** shared branches or commit `.env` files, API keys, or temporary `cookies-*.txt` files.
- **Zero broken checkpoints:** If verification fails, fix (capped at 2–3 retries) or roll back cleanly before committing.
