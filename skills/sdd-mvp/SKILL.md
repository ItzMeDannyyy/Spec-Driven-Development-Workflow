---
name: sdd-mvp
description: >-
  Master orchestrator for the Spec-Driven Development (SDD) AI Workflow (v3).
  Acts as the Manager agent (Neon / high-reasoning tier) chaining all phase
  skills from raw idea to verified DONE MVP and MLP — enforcing human approval
  gates, fresh-session isolation for audits/cleanup, and parallel fast-tier
  worker execution (Backend, UI, Verification) during Phase 4 vertical slices.
---

# SDD-MVP Master Orchestrator (Phases 1–6)

Single entry-point command (`/sdd-mvp`) that orchestrates the complete **Spec-Driven Development AI Workflow (v3)** end-to-end using a **1 Manager + Parallel Fast-Tier Workers** topology.

## When to Activate
- Starting a greenfield project end-to-end with `/sdd-mvp <your project idea>`.
- Resuming an in-progress SDD project at whichever phase or slice comes next.

## Reference Files
- **Worker Brief Template:** [resources/WORKER_BRIEF.template.md](./resources/WORKER_BRIEF.template.md)
- **End-to-End Runbook Example:** [examples/todo-alarm-orchestration-runbook.md](./examples/todo-alarm-orchestration-runbook.md)

---

## Summary Mode (`/sdd-mvp summary`)
If the user invokes `/sdd-mvp summary` (or asks for a summary/help of this skill), **do NOT start a project or spawn any workers**. Reply concisely with this overview:
- **Command:** `/sdd-mvp`
- **Phase & Session Rule:** Phases 1–6 (End-to-End Master Orchestrator) — **Manager (`Neon`) + Parallel Fast-Tier Workers (`Hydrogen` / `flash`)**
- **Purpose:** Single entry-point command that detects workspace state and chains all 9 SDD skills from raw idea to verified `DONE MVP` and `MLP`, orchestrating parallel Frontend/Backend/Verifier workers during Phase 4 and isolated Fresh Auditors for Phase 3 & Phase 5.
- **Inputs -> Outputs:** Project idea (or existing SDD repo to resume) -> `REQUIREMENTS.md` -> audited `SPEC.md` -> committed `Slice 0..n` -> verified & pushed `DONE MVP`
- **Key Gates:** Enforces human approval on Phases 1–3, disjoint file ownership in parallel lanes, 2–3 retry circuit breaker, and 4-gate post-cleanup re-verification.
- **Example Usage:** `/sdd-mvp Build a TODO list web app with notes, completion tracking, and future UTC activity alarms.`
- **Next Skill in Flow:** Orchestrates the full chain automatically (Phases 1–6)

---

## Manager vs. Worker Topology

| Role | Model Tier | Skills Loaded | Responsibility |
| :--- | :--- | :--- | :--- |
| **Manager (Parent)** | **Neon / `inherit`** | `requirements-analyst`, `product-spec-architect`, `git-workflow`, `git-skills` | Runs Phases 1–2 with developer approval, plans worker briefs with disjoint file ownership, integrates slices, steps in if a worker hits the 2–3 retry cap, owns Git commits/pushes. |
| **Fresh Auditor (Subagent)** | **Neon / `inherit`** *(isolated)* | `spec-edge-case-verifier`, `mvp-diff-cleanup` | Runs Phase 3 edge-case audit and Phase 5 `git diff` cleanup in isolated context so judgment is unbiased. |
| **Backend Worker** | **Hydrogen / `flash`** | `SPEC.md` contracts & guardrails | Builds Slice 0 bootstrap, CRUD Slice A (`POST`/`GET`), CRUD Slice B (`PATCH`/`PUT`/`DELETE`), and custom 1-goal backend logic. |
| **Frontend Worker** | **Hydrogen / `flash`** | `design-taste-frontend`, `lucide-icons-only` | Builds Slice A UI (Create/View), Slice B UI (Edit/Delete), and Phase 6 MLP polish strictly inside `frontend/**`. |
| **Verifier Worker** | **Hydrogen / `flash`** | `api-curl-verifier` | Runs `lint`, `tsc`, production `build`, real `curl` evidence tables (>=1 negative case/route), and `scripts/verify-api.mjs`. |

> **Model Pinning Note:** When using `invoke_subagent`, select `Model: "flash"` for fast workers and `Model: "inherit"` for Fresh Auditors. If you want exact model-name pinning (e.g., pinning workers explicitly to Hydrogen by name), pair `/sdd-mvp` with `/teamwork`.

---

## Step 0: Detect Workspace State (Smart Resume)
Before starting, inspect the workspace to resume at the exact right phase:
1. No `REQUIREMENTS.md` and no `SPEC.md` -> Start at **Phase 1**.
2. `REQUIREMENTS.md` exists, no `SPEC.md` -> Confirm requirements are approved, then start **Phase 2**.
3. `SPEC.md` exists, no Slice 0 commit yet -> Confirm Phase 3 audit is done (run **Phase 3** if not), then start **Phase 4 — Slice 0**.
4. Slice commits already exist -> Inspect `git log --oneline -n 10` and `SPEC.md` Section 7, then resume at the next unbuilt slice or **Phase 5**.

---

## Orchestrated Phase-by-Phase Execution

### Phase 1: System Requirements (Manager)
1. Read and follow `skills/requirements-analyst/SKILL.md`.
2. Present the complete `REQUIREMENTS.md` **draft in chat first** (zero tech stack, schemas, or code).
3. **HARD GATE — WAIT** for developer approval/adjustments, then save `REQUIREMENTS.md`.

### Phase 2: Product Discovery & Technical Blueprint (Manager)
1. Read and follow `skills/product-spec-architect/SKILL.md`.
2. Trace every `MVP` requirement into a 7-section `SPEC.md` draft (including `Slice 0 -> Slice n`).
3. Present the `SPEC.md` **draft in chat first** (zero repo init or coding yet).
4. **HARD GATE — WAIT** for developer approval/adjustments, then save `SPEC.md`.

### Phase 3: Edge-Case Filtering Gate (Fresh Auditor — Isolated)
1. Delegate a **read-only** audit to a fresh isolated subagent (`research` / `self` with `Model: "inherit"`, or instruct the user to run `/spec-edge-case-verifier` in a fresh chat) following `skills/spec-edge-case-verifier/SKILL.md`.
2. Present the severity-ranked `EC-xx` findings table without editing `SPEC.md`.
3. **HARD GATE — WAIT** for developer selection (e.g., *"apply all Critical & Important"*), patch only approved fixes across all affected sections of `SPEC.md`, and verify zero contradictions.

### Phase 4: Incremental Vertical Slices (`Slice 0 -> Slice n`)
Never one-shot the MVP. For every worker brief, use [resources/WORKER_BRIEF.template.md](./resources/WORKER_BRIEF.template.md) with explicit **Owned Files** and **Do-Not-Touch Files**.

1. **Slice 0 (Walking Skeleton):**
   - Dispatch `backend-worker` (`flash`) to bootstrap repo, folders, `.env.example`, `.gitignore`, lint/TS config, DB tables/migrations, `GET /api/health`, and blank frontend shell.
   - Dispatch `verifier-worker` (`flash`) to run `lint` + `tsc` + `build` + `api-curl-verifier` on `GET /api/health` (`200`) and unknown route (`404`).
   - Manager commits Slice 0 cleanly via `git-workflow`.

2. **Standard CRUD Resource (2-Slice Split + Parallel Workers):**
   - **Step A:** `backend-worker` builds `POST` & `GET` -> `verifier-worker` runs `api-curl-verifier` (happy + >=1 negative case per route).
   - **Step B (Parallel Fan-Out — ONLY after Step A `curl` passes):**
     - Spawn **`frontend-worker`** (`frontend/**` only, following `design-taste-frontend` + `lucide-icons-only`) to build Slice A Create/View UI with all 5 UI states.
     - Simultaneously spawn **`backend-worker`** (`backend/**` only) to build Slice B (`PATCH`/`PUT`/`DELETE` + ownership checks).
     - Wait for both workers to report back (disjoint files = zero merge conflicts).
   - **Step C:** `verifier-worker` runs `api-curl-verifier` on Slice B routes -> `frontend-worker` wires Edit/Delete UI -> Quick check (`lint` + `tsc` + `curl` + live UI smoke check) -> Manager commits slice via `git-workflow`.

3. **Non-CRUD Feature (Custom 1-Goal Slice):**
   - Auth, Alarms, Search, File Uploads, Jobs, Webhooks: `backend-worker` -> `verifier-worker` (`api-curl-verifier`) -> `frontend-worker` (`design-taste-frontend` + `lucide-icons-only`) -> Quick check -> Manager commits via `git-workflow`.

### Phase 5: Final MVP Verification & Fresh-Session Cleanup
1. Dispatch `verifier-worker` to execute:
   - `OXlint`/`ESLint` + `tsc --noEmit` + production `build`
   - Full `api-curl-verifier` audit across all `SPEC.md` routes (happy + negative + IDOR), saving & running `scripts/verify-api.mjs` (must exit `0`).
2. Perform live UI testing across buttons, routes, tabs, forms, and error/empty states; resolve failures (respecting 2–3 retry cap).
3. **Fresh-Context Cleanup:** Run `mvp-diff-cleanup` in an isolated fresh subagent (or fresh chat) to strip dead code, debug logs, temp files, and any banned shortcuts (`any`, `@ts-ignore`, `eslint-disable`).
4. **Mandatory Post-Cleanup Re-Verification:** Re-run `lint` + `tsc` + production `build` + `node scripts/verify-api.mjs` (exit `0`).
5. **Milestone Push (`DONE MVP`):** Ask developer confirmation before pushing remotely, then invoke `git-skills` (`dev:push` or `merge:dev`) to commit, archive release notes, and push `DONE MVP`.

### Phase 6: MLP (Minimum Lovable Product) & Feedback Loop
- Build developer-curated polish and enhancements using `design-taste-frontend` + `lucide-icons-only`, re-running `node scripts/verify-api.mjs` after every change so MVP routes never regress.

---

## Global Manager Guardrails
- **Enforce Retry Escalation:** If any worker fails a build/lint/curl fix **2–3 times**, stop the worker loop immediately — diagnose as Manager, ask the developer, or revert cleanly to the last committed slice.
- **No Silent Shortcuts:** Reject any worker output containing `any`, `@ts-ignore`, `@ts-expect-error`, `eslint-disable`, fabricated `curl` responses, or raw Unicode emojis in UI code.
- **Keep `SPEC.md` True:** If any slice forces a contract or schema adjustment, Manager updates `SPEC.md` before launching the next slice.
