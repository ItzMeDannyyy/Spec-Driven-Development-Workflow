---
name: requirements-analyst
description: >-
  Use in Phase 1 of the Spec-Driven Development (SDD) workflow when the user
  shares a greenfield product or system idea and wants to define Functional
  Requirements (FR), Non-Functional Requirements (NFR), and Business &
  Constraints Requirements (BC), or draft and finalize REQUIREMENTS.md before
  product discovery, architecture, or coding begins.
---

# Requirements Analyst (Phase 1)

Transform a raw product or system idea into a clear, testable, traceable `REQUIREMENTS.md` **before** any product discovery, tech stack selection, database design, UI wireframing, or coding begins.

## When to Activate
- Starting a new greenfield project or system from an idea.
- User asks to define Functional Requirements (`FR`), Non-Functional Requirements (`NFR`), Business Rules, Constraints (`BC`), or MVP scope.
- User invokes `/requirements-analyst` or asks to create/refine `REQUIREMENTS.md`.

## Reference Files
- **Output Template:** [resources/REQUIREMENTS.template.md](./resources/REQUIREMENTS.template.md)
- **Gold-Standard Example:** [examples/todo-alarm-requirements.md](./examples/todo-alarm-requirements.md)

Read the template before drafting `REQUIREMENTS.md`. Read the example when you need a concrete reference for granularity, `Given / When / Then` phrasing, or `MVP` vs. `MLP/Later` scoping.

---

## Summary Mode (`/requirements-analyst summary`)
If the user invokes `/requirements-analyst summary` (or asks for a summary/help of this skill), **do NOT start Phase 1 or write any files**. Reply concisely with this overview:
- **Command:** `/requirements-analyst`
- **Phase & Session Rule:** Phase 1 (System Requirements) — Standard session
- **Purpose:** Turns a raw greenfield idea into numbered, testable Functional (`FR`), Non-Functional (`NFR`), and Business/Constraint (`BC`) requirements labeled `MVP` vs. `MLP/Later`.
- **Inputs -> Outputs:** Project idea prompt -> `REQUIREMENTS.md` (drafted in chat first, saved only after approval)
- **Key Gates:** Draft-first approval required; bans vague adjectives ("fast", "scalable"); strictly zero tech stack, DB schema, or code in Phase 1.
- **Example Usage:** `/requirements-analyst I want to build a TODO app where users add notes, track completion, and set activity alarms.`
- **Next Skill in Flow:** `/product-spec-architect`

---

## Procedure

### 1. Check Existing Workspace State (Update-Safe)
- Check whether `REQUIREMENTS.md` already exists in the workspace root.
- If it exists, read it first and **merge or refine** requirements rather than blindly overwriting prior decisions.

### 2. Clarify Only Blocking Ambiguities
- **Do not stall** with a long questionnaire when the prompt is reasonably clear. Make sensible MVP assumptions and list every assumption explicitly under **Section 5: Assumptions & Open Questions** for developer sign-off.
- Ask at most **3–5 concise clarifying questions** *only* when a critical scope boundary (target actors, core workflow, platform/runtime, or auth/multi-user model) cannot be safely inferred.

### 3. Enforce Testability & Anti-Vagueness Rules
Every requirement must map to observable, verifiable behavior using traceable IDs (`FR-01`, `NFR-01`, `BC-01`). **Ban vague adjectives** and translate them into concrete criteria:

| Avoid (Vague) | Write Instead (Testable / Observable) |
| :--- | :--- |
| "The app should be fast" | "Core CRUD API responses complete within 300 ms p95 under normal single-user load." |
| "The system must be secure" | "Protected routes require a valid session and restrict read/write operations to the record owner (`user_id`)." |
| "User-friendly UI" | "Every view defines explicit Loading, Empty, Validation Error, and Server/Network Error states and is usable on mobile and desktop viewports." |
| "Scalable storage" | "Created records persist reliably across browser refreshes and server restarts with schema-enforced required fields." |

### 4. Draft `REQUIREMENTS.md` in Chat First (Draft-First Rule)
Follow the exact 5-section layout in [resources/REQUIREMENTS.template.md](./resources/REQUIREMENTS.template.md):

1. **Overview, Problem Statement & Actors:** 1–3 sentence problem statement + explicit actor definitions (e.g., `Guest`, `Authenticated User (Owner)`, `Admin`).
2. **Functional Requirements (`FR`):** Grouped by capability with columns `ID | Capability | Actor | Requirement | Priority | Acceptance Criteria`.
   - Every `FR` **must** specify an **Actor** (so Phase 2 & Phase 3 can enforce AuthZ / IDOR boundaries).
   - Every `FR` **must** be tagged `MVP` or `MLP/Later`.
   - Every `FR` **must** use concrete `Given / When / Then` acceptance criteria.
3. **Non-Functional Requirements (`NFR`):** Greenfield-realistic only (no premature enterprise bloat). Cover only what applies: Security & AuthZ, Data Persistence & Integrity, Performance & Responsiveness, Usability & Failure States, and Maintainability/Observability (`lint`, type safety, structured errors).
4. **Business Rules, Constraints (`BC`) & Explicit MVP Non-Goals:**
   - Hard domain invariants (e.g., `BC-01: An alarm timestamp cannot be set in the past`).
   - Platform, browser, privacy, timezone, or third-party constraints.
   - **Out of Scope (Non-Goals for MVP):** Explicitly list deferred or excluded capabilities to prevent scope creep.
5. **Assumptions & Open Questions:** List every inferred decision so the developer can quickly confirm or override it.

### 5. Strict Phase 1 Hold Gates
- **Draft-First Gate:** Present the complete `REQUIREMENTS.md` draft **in chat first** for developer review. **Do NOT write `REQUIREMENTS.md` to disk** until the developer explicitly approves (or unless the user explicitly instructed writing it immediately in their prompt).
- **No Premature Design or Coding:** **Do NOT** pick frameworks/ORMs, design DB tables, invent API routes, sketch wireframes, or write source code in Phase 1. Stay strictly focused on *what* the system must do and *what constraints* apply.

### 6. Self-Verification Checklist (Before Presenting Draft)
Verify every item before responding:
- [ ] Every user capability mentioned in the prompt maps to at least one numbered `FR`.
- [ ] Every `FR` specifies an `Actor`, a `Priority` (`MVP` or `MLP/Later`), and testable `Given / When / Then` acceptance criteria.
- [ ] Zero unmeasurable buzzwords ("fast", "scalable", "intuitive", "secure") remain without concrete metrics/behaviors.
- [ ] Realistic MVP `NFR`s, hard domain `BC` invariants, and explicit **MVP Non-Goals** are documented.
- [ ] Zero tech stack, DB schema, API endpoint, or implementation code leaked into the draft.

### 7. Approval & Phase 2 Handoff
1. After presenting the draft in chat, prompt the developer:
   > **Review the `REQUIREMENTS.md` draft above.** Confirm as-is or tell me what to adjust — once approved, I will save `REQUIREMENTS.md` to the workspace.
2. Once the developer approves (and after applying any requested tweaks):
   - Write the finalized `REQUIREMENTS.md` to the workspace root.
   - End with the Phase 2 handoff cue:
     > **`REQUIREMENTS.md` has been saved.** Next, invoke **`/product-spec-architect`** (Phase 2) to run Product Discovery and generate `SPEC.md` with your architecture, contracts, and `Slice 0..n` plan.
