## SPEC.md Edge-Case Audit Report

> **Audited Spec:** `examples/todo-alarm-spec.md`  
> **Cross-Checked Against:** `examples/todo-alarm-requirements.md`  
> **Session Mode:** Fresh AI Session (Read-Only Audit — `SPEC.md` Not Yet Modified)

### Findings Summary
- **Critical:** 1
- **Important:** 3
- **Minor:** 1

| ID | Severity | Dimension | Spec Section | Overlooked Edge Case | Concrete Proposed Fix |
| :--- | :--- | :--- | :--- | :--- | :--- |
| EC-01 | Critical | Security & AuthZ | Sec 3, Sec 4.4, Slice 1 | Frontend runs on `localhost:5173` and backend on `localhost:3001` using an `HttpOnly` session cookie, but `SPEC.md` does not specify CORS `credentials: true`, fetch `credentials: "include"`, or cookie `SameSite=Lax` / `Secure` (prod) attributes. Without these, browsers silently drop auth cookies on every request. | Lock CORS (`origin: CORS_ORIGIN`, `credentials: true`), client fetch (`credentials: "include"`), and cookie flags (`HttpOnly`, `SameSite=Lax`, `Secure` when `NODE_ENV=production`) in Sec 3, Sec 6, and Slice 1. |
| EC-02 | Important | API Contracts & Data | Sec 4.4, Slice 4 | `PATCH /api/todos/:id/alarm` defines `{ alarm_at: isoUtcFuture \| null, alarm_dismissed?: boolean }`. If a user dismisses an already-due (past) alarm without modifying `alarm_at`, the schema must explicitly make `alarm_at` optional so dismissing `{ alarm_dismissed: true }` does not fail the `BC-01` future-timestamp check. | Update `PATCH /api/todos/:id/alarm` schema to `{ alarm_at?: isoUtcFuture \| null, alarm_dismissed?: boolean }` (at least one key required), and validate `alarm_at > now(UTC)` only when `alarm_at` is non-null and explicitly provided. Reset `alarm_dismissed = false` whenever a new future `alarm_at` is saved. |
| EC-03 | Important | Data / State Transition | Sec 4.4, Slice 3 | `BC-03` states completing a TODO suppresses its alarm unless a new future alarm is set. If an owner marks a TODO completed while an alarm is pending/due, and later unchecks `is_completed` back to `false`, the old `alarm_at` would immediately re-trigger unless `alarm_dismissed` is set to `true` (or `alarm_at` cleared) on completion. | Specify in `PATCH /api/todos/:id` (Slice 3) that transitioning `is_completed` from `false` to `true` atomically sets `alarm_dismissed = true`, ensuring reopening never fires a stale alarm. |
| EC-04 | Important | UI & Idempotency | Sec 1.2, Slice 2 & 3 | `TodoCreateForm.tsx` and `TodoItemRow.tsx` do not specify an in-flight submit lock. Double-clicking "Add Activity" or "Delete" can create duplicate TODO rows or trigger noisy `404` errors on the second delete request. | Add an explicit guardrail in Sec 1.2 & Sec 6 requiring submit/delete buttons to disable while their mutation request is in flight (`isPending`). |
| EC-05 | Minor | Verifiability (`curl`) | Sec 7 (Slice 1) | Slice 1 lists `POST /api/auth/logout` in Sec 4.4 (`401` error code), but its Slice 1 curl cases omit both happy and negative tests for `/api/auth/logout`. | Add `POST /api/auth/logout` without cookie -> `401` and with cookie -> `200` (followed by `/api/auth/me` -> `401`) to Slice 1 curl verification cases. |

### Out-of-Scope / Deferred to MLP (Not Blocking MVP)
- Email verification, password-reset flows, and OAuth social login (keep simple email+password for MVP).
- Redis-backed distributed rate limiting on `/api/auth/login` (lightweight in-memory limiter is optional; full rate-limiting infra deferred to MLP).
- Server-Sent Events / WebSockets for cross-tab live alarm sync (30-second client polling suffices for MVP).

---

> **Approval Required:** Reply with which findings to merge into `SPEC.md` (for example: `apply all Critical & Important`, `apply EC-01, EC-02`, or `apply all`). No files have been modified yet.
