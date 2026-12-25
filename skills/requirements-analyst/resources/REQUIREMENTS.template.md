# System Requirements: <Project Name>

## 1. Overview & Target Actors
- **Problem Statement:** <1–3 sentences describing the user problem and what the system solves.>
- **Target Actors / Roles:**
  - **<Actor 1, e.g., Guest>:** <What this actor can access or do.>
  - **<Actor 2, e.g., Authenticated User (Owner)>:** <What this actor owns and manages.>
  - **<Actor 3, e.g., Admin (if applicable)>:** <Privileged operations, if any.>

---

## 2. Functional Requirements (FR)

Group by core capability. Every `FR` must define an **Actor**, **Priority** (`MVP` vs. `MLP/Later`), and observable **Given / When / Then** acceptance criteria.

| ID | Capability | Actor | Requirement | Priority | Acceptance Criteria |
| :--- | :--- | :--- | :--- | :--- | :--- |
| FR-01 | <Capability> | <Actor> | The system shall allow <actor> to <observable action>. | MVP | Given <precondition>, when <action>, then <verifiable outcome>. |
| FR-02 | <Capability> | <Actor> | The system shall allow <actor> to <observable action>. | MVP | Given <precondition>, when <action>, then <verifiable outcome>. |
| FR-03 | <Capability> | <Actor> | The system shall allow <actor> to <observable action>. | MLP/Later | Given <precondition>, when <action>, then <verifiable outcome>. |

---

## 3. Non-Functional Requirements (NFR)

Keep strictly greenfield-realistic for an MVP. Include only sections applicable to the system:

- **NFR-01 (Security & Authorization):** <Authentication model, resource ownership isolation (`user_id` scoping), server-side input validation, and secret hygiene.>
- **NFR-02 (Data Persistence & Integrity):** <Persistence across refreshes/restarts, required field constraints, and duplicate/boundary handling.>
- **NFR-03 (Performance & Responsiveness):** <Concrete latency/load budgets for primary user actions (e.g., <= 300 ms p95 for core reads/writes).>
- **NFR-04 (Usability & UI Failure States):** <Explicit Loading, Empty, Validation Error, and Server/Network Error states; responsive desktop/mobile and keyboard usability.>
- **NFR-05 (Maintainability & Observability):** <Strict static type-checking, clean linting with zero bypasses, and structured error reporting.>

---

## 4. Business Rules, Constraints (BC) & MVP Non-Goals

### Domain Invariants
- **BC-01:** <Hard business rule that cannot be violated (e.g., timestamp/value/ownership invariant).>
- **BC-02:** <Hard business rule.>

### Technical & Operational Constraints
- **BC-03:** <Platform, browser, device, timezone, offline, privacy, or third-party constraint.>

### Out of Scope (Non-Goals for MVP)
- <Feature explicitly deferred to MLP or excluded to protect MVP velocity.>
- <Feature explicitly deferred to MLP or excluded.>

---

## 5. Assumptions & Open Questions
- **Assumption 1:** <Inferred product/scope decision for quick developer sign-off or override.>
- **Assumption 2:** <Inferred product/scope decision.>
- **Open Question (if any):** <Concise blocking question requiring developer input.>
