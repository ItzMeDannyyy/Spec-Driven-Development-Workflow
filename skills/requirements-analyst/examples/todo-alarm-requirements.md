# System Requirements: Activity TODO & Alarm App

## 1. Overview & Target Actors
- **Problem Statement:** Users need a lightweight personal web application to capture notes and activities they plan to do, persist and review them anytime, track completion status, and set time-based alarms so important activities are not forgotten.
- **Target Actors / Roles:**
  - **Guest:** Unauthenticated visitor who can register or sign in, but cannot view or mutate any user's TODO items.
  - **Authenticated User (Owner):** Signed-in user who creates, reads, updates, completes, deletes, and configures alarms strictly on their own TODO items.

---

## 2. Functional Requirements (FR)

| ID | Capability | Actor | Requirement | Priority | Acceptance Criteria |
| :--- | :--- | :--- | :--- | :--- | :--- |
| FR-01 | Create Activity | Owner | The system shall allow an owner to create a TODO activity with a required title and optional notes. | MVP | Given a non-empty title (1–120 chars), when the owner submits the form, then the activity is persisted and appears immediately in the owner's list. |
| FR-02 | View Activities | Owner | The system shall display all saved activities belonging to the signed-in owner ordered by creation time or upcoming alarm. | MVP | Given saved activities exist, when the owner opens or refreshes the app, then all of the owner's activities are rendered with title, notes preview, completion state, and alarm status. |
| FR-03 | Update & Toggle Status | Owner | The system shall allow an owner to edit an activity's title/notes and toggle its completion status (pending vs. completed). | MVP | Given an existing activity owned by the user, when the owner toggles completion or saves edits, then the updated state persists across page refreshes. |
| FR-04 | Delete Activity | Owner | The system shall allow an owner to permanently delete an activity they own. | MVP | Given an existing activity owned by the user, when the owner confirms deletion, then the activity is removed from persistence and no longer appears in the list. |
| FR-05 | Set Activity Alarm | Owner | The system shall allow an owner to attach, update, or clear a future alarm date/time on any activity. | MVP | Given a valid future date/time, when the owner saves the alarm on an activity, then the alarm timestamp is persisted and displayed on that activity. |
| FR-06 | Trigger Due Alarm | Owner | The system shall visibly alert the owner in the active web session when an incomplete activity's alarm time is reached or passed, and allow dismissing the alert. | MVP | Given an incomplete activity whose alarm timestamp is reached while the app is open, when the trigger window elapses, then an in-app alert indicator appears until dismissed or the activity is completed. |
| FR-07 | User Authentication | Guest / Owner | The system shall allow guests to sign up and sign in so each user's activities remain private. | MVP | Given valid credentials, when a guest signs in, then an authenticated session is established and only that user's activities are accessible. |
| FR-08 | Recurring Alarms & Tags | Owner | The system shall allow organizing activities with custom color tags and repeating daily/weekly alarms. | MLP/Later | Given a recurring schedule or tag filter, when applied, then matching activities are filtered and completed recurring items schedule their next occurrence. |

---

## 3. Non-Functional Requirements (NFR)

- **NFR-01 (Security & Authorization):** Every activity operation must verify an active session and enforce ownership (`record.user_id === session.user_id`); unauthorized requests must be rejected without leaking another user's data. All inputs must be validated server-side.
- **NFR-02 (Data Persistence & Integrity):** All activities, notes, completion states, and alarm timestamps must persist reliably across browser refreshes and server restarts; empty/whitespace-only titles and malformed timestamps must be rejected.
- **NFR-03 (Performance & Responsiveness):** Core activity read/write operations should complete within 300 ms p95 under normal single-user usage, and alarm due-checks should fire within 60 seconds of the scheduled minute.
- **NFR-04 (Usability & UI Failure States):** Every screen must explicitly handle `Loading`, `Empty` (first-time user with zero activities), `Validation Error`, and `Server/Network Error` states, and remain usable on both desktop and mobile viewports.
- **NFR-05 (Maintainability & Observability):** The codebase must pass strict static type-checking and linting with zero type/lint suppressions, and return consistent structured error responses for all failure cases.

---

## 4. Business Rules, Constraints (BC) & MVP Non-Goals

### Domain Invariants
- **BC-01:** An alarm timestamp cannot be set in the past when creating or updating an alarm.
- **BC-02:** An activity title is mandatory, trimmed of leading/trailing whitespace, and bounded between 1 and 120 characters; optional notes are bounded at 2,000 characters.
- **BC-03:** Marking an activity as completed suppresses any active or pending alarm notification for that activity unless the user re-opens it and sets a new future alarm.

### Technical & Operational Constraints
- **BC-04:** All alarm timestamps must be stored in UTC (ISO-8601) and rendered in the user's local browser timezone to prevent DST and timezone drift.
- **BC-05:** MVP alarms notify inside an open web browser session; background OS push notifications when the browser is closed are deferred.

### Out of Scope (Non-Goals for MVP)
- Native mobile apps (iOS/Android) or closed-browser Web Push / SMS / Email alarm delivery.
- Shared or collaborative TODO lists between multiple users.
- Recurring alarms, snooze intervals, drag-and-drop manual reordering, or calendar integrations (deferred to MLP).

---

## 5. Assumptions & Open Questions
- **Assumption 1:** The MVP targets a responsive web application with basic per-user account isolation (single owner per TODO item). If you prefer a zero-auth local single-user MVP first, confirm and `FR-07` / ownership rules can be simplified accordingly.
- **Assumption 2:** In-app visual/audio alert while the browser tab is open satisfies MVP alarm behavior (`BC-05`).
- **Assumption 3:** Editing an already-overdue activity's title/notes without changing `alarm_at` is permitted; `BC-01` validates that any *newly set or modified* alarm timestamp is in the future.
