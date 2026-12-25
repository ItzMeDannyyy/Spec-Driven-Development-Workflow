---
name: spec-edge-case-verifier
description: >-
  Use in Phase 3 (Edge-Case Filtering Gate) of the Spec-Driven Development
  (SDD) workflow to critically audit SPEC.md against REQUIREMENTS.md for
  overlooked edge cases, schema flaws, API contract gaps, security/AuthZ bugs,
  UI failure states, and slice dependency issues before implementation starts.
  Designed to run in a fresh AI session or isolated subagent.
---

# SPEC Edge-Case Verifier (Phase 3)

Perform an adversarial, greenfield-realistic audit of `SPEC.md` **before any code is written**, present severity-ranked findings with concrete fixes for developer sign-off, and cleanly merge only approved fixes back into `SPEC.md`.

## When to Activate
- After `SPEC.md` is finalized in Phase 2, strictly before starting Phase 4 (Slice 0).
- Whenever the user invokes `/spec-edge-case-verifier` or asks to review, stress-test, filter, or audit `SPEC.md` for overlooked edge cases.

## Reference Files
- **Audit Report Template:** [resources/AUDIT_REPORT.template.md](./resources/AUDIT_REPORT.template.md)
- **Gold-Standard Example:** [examples/todo-alarm-audit.md](./examples/todo-alarm-audit.md)

Read the template before formatting your audit report. Read the example to match the expected severity calibration and concrete fix precision.

---

## Summary Mode (`/spec-edge-case-verifier summary`)
If the user invokes `/spec-edge-case-verifier summary` (or asks for a summary/help of this skill), **do NOT audit or modify any files**. Reply concisely with this overview:
- **Command:** `/spec-edge-case-verifier`
- **Phase & Session Rule:** Phase 3 (Edge-Case Filtering Gate) — **Fresh AI Session** (or isolated subagent)
- **Purpose:** Adversarially audits `SPEC.md` against `REQUIREMENTS.md` across 7 greenfield-realistic dimensions (Traceability, Data/Schema, API Contracts, Security/AuthZ & IDOR, UI States, Slice Dependencies, Verifiability) before code is written.
- **Inputs -> Outputs:** `SPEC.md` + `REQUIREMENTS.md` -> Severity-ranked `EC-xx` findings table -> Consistently patched `SPEC.md` (only approved fixes)
- **Key Gates:** Never edits `SPEC.md` before human approval; defers enterprise over-engineering to MLP; zero coding in Phase 3.
- **Example Usage:** `/spec-edge-case-verifier Audit @SPEC.md against @REQUIREMENTS.md and wait for my approval before patching.`
- **Next Skill in Flow:** Phase 4 Slice 0 (`/api-curl-verifier` + `/git-workflow`)

---

## Fresh-Session Isolation Rule
- This skill is designed to run in a **fresh AI session** so the reviewer is not anchored to design assumptions made while drafting `SPEC.md`.
- If invoked in the **same conversation** that drafted `SPEC.md`, delegate the read-only audit to a fresh `research` subagent — or explicitly re-read `SPEC.md` and `REQUIREMENTS.md` from disk with strict adversarial skepticism before producing findings.

---

## Procedure

### 1. Read Source Artifacts in Full
- Read `SPEC.md` completely from disk.
- Read `REQUIREMENTS.md` (if present) to verify 100% traceability of every `MVP`-tagged `FR`, `NFR`, and `BC`.

### 2. Audit Across All 7 Greenfield MVP Dimensions
Focus strictly on **realistic, high-probability failure modes for a greenfield MVP**. Place over-engineered or enterprise-scale concerns (e.g., distributed locking, multi-region failover, OAuth federation) under **Out-of-Scope / Deferred to MLP** so they never bloat MVP slices.

1. **Requirements Traceability:**
   - Is any `MVP`-tagged `FR`, `NFR`, or `BC` from `REQUIREMENTS.md` missing, weakened, or contradicted in `SPEC.md`?
   - Did any `MLP/Later` feature accidentally creep into an MVP slice?
2. **Data & Schema Integrity:**
   - Missing `NOT NULL`, `UNIQUE`, foreign keys, indexes, or `ON DELETE` cascade rules?
   - Boundary inputs: empty/whitespace strings, max lengths, negative/zero values, special characters?
   - Timezone, DST, UTC storage, or past/future timestamp bugs (especially partial edits on items with existing past timestamps)?
   - State transition edge cases (e.g., toggling completed -> incomplete re-triggering old alarms) and duplicate-submission / idempotency hazards?
3. **API Contracts & Runtime Validation:**
   - Missing runtime validators (relying only on TypeScript types) or unvalidated route params (e.g., malformed UUID `:id` crashing with `500` instead of `400`)?
   - Missing or inconsistent JSON error envelope / status codes (`400`, `401`, `403`, `404`, `409`)?
   - Ambiguous `PATCH` vs. `PUT` partial-update semantics or undefined empty-list response shapes?
4. **Security & Authorization (AuthZ):**
   - Authentication verified without **resource ownership** (`AND user_id = session.id`) — IDOR risk?
   - Sensitive fields (`password_hash`, internal tokens) accidentally returned in responses?
   - Cross-origin dev/prod cookie & CORS mismatches (`credentials: "include"`, `SameSite`, `HttpOnly`, `Secure`)?
   - Missing `.env` secret hygiene?
5. **UI & Interactive Failure States:**
   - Missing `Loading`, `Empty`, `Validation Error`, or `Server/Network Error` states on any core screen?
   - Broken browser refresh persistence, unguarded deep-link redirects, or double-submit clicks while a request is in flight?
6. **Slice Plan & Dependency Integrity:**
   - Does **Slice 0** actually unblock Slice 1 (`lint`, `tsc`, `build`, DB tables/migrations, `GET /api/health`)?
   - Does any slice depend on auth, a table, or an endpoint scheduled in a *later* slice?
   - Do non-CRUD features (Auth, Alarms, Search, File Uploads, Webhooks) use clean 1-goal slices rather than forced `POST/GET` vs. `PATCH/DELETE` splits?
   - Are parallel execution lanes (Slice A UI + Slice B Backend) genuinely disjoint with zero file-edit conflicts?
7. **Verifiability (`curl` & Live UI):**
   - Does every API route in every slice define both happy-path **and** at least 1 negative `curl` case?
   - Does every slice define a concrete live UI check and clean `git commit` checkpoint?

### 3. Present Severity-Ranked Report (Strict No-Edit Hold Gate)
- **DO NOT edit `SPEC.md` yet.**
- Format all findings using [resources/AUDIT_REPORT.template.md](./resources/AUDIT_REPORT.template.md) with numbered IDs (`EC-01`, `EC-02`, ...):
  - **Critical:** Breaks correctness, security/AuthZ, cookie/CORS wiring, data integrity, or blocks slices from running.
  - **Important:** High-probability runtime bug (validation, timezone/state transition, error state, double-submit, slice ordering).
  - **Minor:** Clarity, test-case, or polish gap that prevents rework during implementation.
- Include a brief **Out-of-Scope / Deferred to MLP** list so good future ideas are captured without bloating MVP.

### 4. Human-in-the-Loop Approval & Consistent Spec Patching
1. **WAIT** for the developer to select which findings to apply (e.g., *"apply all Critical & Important"*, *"apply EC-01 and EC-02"*, *"apply all"*, or *"skip"*).
2. Merge **only approved fixes** cleanly into `SPEC.md`, updating **every affected section consistently** (User Flows, UI State Matrix, DB Schema, API Route Table, Guardrails, and Slice Plan).
3. Re-read every modified section of `SPEC.md` to confirm **zero internal contradictions** and intact traceability.

### 5. Self-Verification Checklist (Before Declaring Phase 3 Complete)
- [ ] All 7 dimensions were audited against both `SPEC.md` and `REQUIREMENTS.md`.
- [ ] No edits were made to `SPEC.md` prior to explicit developer approval.
- [ ] Every approved `EC-xx` fix was propagated consistently across all relevant sections of `SPEC.md`.
- [ ] Zero application code was written during Phase 3.

### 6. Phase 4 Handoff
End with a clear readiness signal:
> **`SPEC.md` has been audited, patched, and verified (zero contradictions).** You are ready to begin **Phase 4 — Slice 0 (Bootstrap)**, using **`/api-curl-verifier`** and **`/git-workflow`** to verify and commit the walking skeleton.
