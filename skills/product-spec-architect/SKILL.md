---
name: product-spec-architect
description: >-
  Use in Phase 2 (Product Discovery & Technical Blueprint) of the Spec-Driven
  Development (SDD) workflow after REQUIREMENTS.md is approved, or when the user
  asks to plot end-to-end MVP user flows, visualize system architecture, lock
  the tech stack, design DB schemas and API contracts, define coding guardrails,
  and create an incremental Slice 0..n vertical slice plan in SPEC.md.
---

# Product Spec Architect (Phase 2)

Turn approved requirements (`REQUIREMENTS.md`) into an implementation-ready `SPEC.md` covering product discovery, technical architecture, data/API contracts, execution guardrails, and an incremental **Vertical Slice Plan (`Slice 0 -> Slice n`)** — never a one-shot MVP prompt.

## When to Activate
- After `REQUIREMENTS.md` is confirmed and saved (Phase 1 -> Phase 2).
- User invokes `/product-spec-architect` or asks for Product Discovery, System Architecture, DB Schema, API Contracts, Coding Guardrails, Slice Plan, or creating/updating `SPEC.md`.

## Reference Files
- **Output Template:** [resources/SPEC.template.md](./resources/SPEC.template.md)
- **Gold-Standard Example:** [examples/todo-alarm-spec.md](./examples/todo-alarm-spec.md)

Read the template before drafting `SPEC.md`. Read the example when you need a concrete reference for Mermaid diagrams, API contract tables, or CRUD-parallel vs. non-CRUD slice decomposition.

---

## Summary Mode (`/product-spec-architect summary`)
If the user invokes `/product-spec-architect summary` (or asks for a summary/help of this skill), **do NOT start Phase 2 or write any files**. Reply concisely with this overview:
- **Command:** `/product-spec-architect`
- **Phase & Session Rule:** Phase 2 (Product Discovery & Technical Blueprint) — Standard session
- **Purpose:** Translates approved `REQUIREMENTS.md` into a 7-section `SPEC.md` covering end-to-end MVP flows, 5 UI states, Mermaid architecture, locked stack, DB schema, API contracts, guardrails, and an incremental `Slice 0 -> Slice n` plan.
- **Inputs -> Outputs:** `REQUIREMENTS.md` -> `SPEC.md` (drafted in chat first, saved only after approval)
- **Key Gates:** Draft-first approval required; 100% MVP requirement traceability; never plans a one-shot MVP; zero repo init or coding in Phase 2.
- **Example Usage:** `/product-spec-architect REQUIREMENTS.md is approved. Generate SPEC.md with architecture, schema, API contracts, and Slice 0..n plan.`
- **Next Skill in Flow:** `/spec-edge-case-verifier` *(open a fresh AI session)*

---

## Procedure

### 1. Read Source Artifacts (Update-Safe & Traceable)
- Check for `REQUIREMENTS.md` in the workspace root and read it in full.
  - If `REQUIREMENTS.md` is missing, inform the user that running `/requirements-analyst` first is recommended, or proceed only if they explicitly provide MVP requirements inline.
- Check whether `SPEC.md` already exists. If it does, read it and **refine or merge** updates rather than blindly overwriting prior architectural decisions.
- Ensure **every `MVP`-tagged `FR`, `NFR`, and `BC`** from `REQUIREMENTS.md` is mapped explicitly into `SPEC.md` (including a concise **Traceability Matrix**). Keep `MLP/Later` items strictly in a short **Deferred to MLP** list so they never bloat MVP slices.

### 2. Draft `SPEC.md` Across All 7 Mandatory Sections
Follow [resources/SPEC.template.md](./resources/SPEC.template.md) and include every required section:

1. **Product Discovery & End-to-End MVP Flows:**
   - Walk through every MVP user journey start to finish (`entry -> action -> persistence -> feedback`).
   - Explicitly define all **5 UI states** per core screen: `Loading`, `Empty`, `Success`, `Validation Error`, and `Server/Network Error`.
   - Separate **MVP Scope** vs. **Deferred to MLP** and include a **Requirements Traceability Matrix** (`ID -> Route/Component -> Slice`).
2. **System Architecture Visualization:**
   - Provide a clean Mermaid diagram (`flowchart TD` or `flowchart LR`) covering Client/UI, Backend/API, Auth, Database, and any background/external services.
   - Quote Mermaid labels containing parentheses or special characters and **never use HTML tags** (`<br/>`, `<b>`) inside labels.
   - Summarize component responsibilities in concise bullets.
3. **Tech Stack, Tooling & Environment Variables:**
   - Lock concrete versions/choices for Frontend, Backend, Database/ORM, Runtime Validation (e.g., Zod), Linter (`OXlint` or `ESLint`), Type-check (`tsc`), Build, and Verification scripts.
   - List required `.env` variable names and safe placeholder formats (never real secrets).
4. **Database Schema & API Contracts:**
   - **DB Schema:** Tables/collections, columns, types, nullability, defaults, PK/FK, unique constraints, indexes, and cascade rules. Include a Mermaid `erDiagram` whenever there are 2+ related tables.
   - **JSON Error Envelope:** Lock one consistent error response format (e.g., `{ "error": { "code": "...", "message": "...", "details": [...] } }`).
   - **API Route Table:** `Method | Path | Auth & Ownership Rule | Request Schema | Success Response | Error Codes` with explicit negative status codes (`400`, `401`, `403`, `404`, `409`).
5. **Folder Structure:**
   - Concrete directory tree covering backend routes, services, runtime validators, DB schema/migrations, frontend pages/components/hooks, and verification scripts (`scripts/verify-api.ps1` / `.mjs`).
6. **Coding Guardrails:**
   - Validate all external API inputs at runtime (never rely solely on TypeScript types).
   - Enforce both authentication **and** resource ownership (anti-IDOR) on every protected route.
   - Zero `any`, `@ts-ignore`, `@ts-expect-error`, `eslint-disable`, or weakened test assertions to force checks green.
   - Cap automated build/test fix loops at **2–3 retries** before pausing for human diagnosis or reverting to the last clean slice commit.
   - Keep `SPEC.md` synchronized immediately whenever implementation forces a schema or contract change.
7. **Vertical Slice Plan (`Slice 0 -> Slice n`):**
   - **Slice 0 (Bootstrap / Walking Skeleton):** Repo init, folder structure, `.env`, `.gitignore`, lint + TS config, DB tables/migrations, and `GET /api/health`. Done criteria: `lint` + `tsc` + `build` + `curl GET /api/health` (`200`) -> `git commit`.
   - **Standard CRUD Resources (2-Slice Split + Parallelism):**
     - *Slice A Backend:* Build `POST` & `GET` endpoints -> verify via `/api-curl-verifier`.
     - *Parallel Lane (after Slice A `curl` passes):* Build **Slice A UI** (Create & View via `/design-taste-frontend` + `/lucide-icons-only`) **in parallel** with **Slice B Backend** (`PATCH`/`PUT`/`DELETE`).
     - *Slice B Completion:* Verify Slice B API via `/api-curl-verifier` -> wire Edit/Delete UI -> quick check (`lint` + `tsc` + `curl`) -> `git commit` (`/git-workflow`).
   - **Non-CRUD Features (Custom 1-Goal Slices):** Auth (signup/login/session), Alarms/Reminders, Search, File Uploads, Background Jobs, or Webhooks use focused 1-goal vertical slices (`backend/logic -> verify -> UI -> quick check -> git commit`).
   - Every slice must specify: **Goal**, **Mapped Requirements**, **Owned Files/Routes**, **Curl Verification Cases (Happy + >=1 Negative)**, **Live UI Check**, and **Git Commit Checkpoint**.

### 3. Strict Phase 2 Hold Gates
- **Draft-First Gate:** Present the complete `SPEC.md` draft **in chat first** for developer review. **Do NOT write `SPEC.md` to disk** until the developer explicitly approves (unless the user explicitly requested writing it immediately).
- **No Premature Coding:** **Do NOT** initialize the repo, install packages, create migrations, or write application code during Phase 2.

### 4. Self-Verification Checklist (Before Presenting Draft)
Verify every item before responding:
- [ ] Every `MVP`-tagged `FR`, `NFR`, and `BC` from `REQUIREMENTS.md` is traced in the Matrix and assigned to a slice.
- [ ] Every core screen explicitly defines all 5 UI states (`Loading`, `Empty`, `Success`, `Validation Error`, `Server/Network Error`).
- [ ] Slice 0 produces a verifiable walking skeleton with `GET /api/health` and clean commit gate.
- [ ] Every API route specifies Auth + Ownership rules, happy response, and concrete negative error codes (`400`/`401`/`403`/`404`/`409`).
- [ ] Non-CRUD features use custom 1-goal slices instead of forced CRUD splits, and parallel lanes have disjoint file ownership.
- [ ] Mermaid diagrams contain zero HTML tags and quote labels with special characters.

### 5. Approval & Fresh-Session Phase 3 Handoff
1. After presenting the draft in chat, prompt the developer:
   > **Review the `SPEC.md` draft above.** Confirm as-is or tell me what to adjust — once approved, I will save `SPEC.md` to the workspace.
2. Once the developer approves (and after applying any requested tweaks):
   - Write `SPEC.md` to the workspace root.
   - End with the **Fresh-Session Phase 3 handoff cue**:
     > **`SPEC.md` has been saved.** Next, open a **fresh AI session** (so the audit is unbiased) and run **`/spec-edge-case-verifier`** (Phase 3) to filter overlooked edge cases before starting Slice 0.
