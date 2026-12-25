# Technical Specification: Activity TODO & Alarm App

> **Source of Truth:** Derived from `examples/todo-alarm-requirements.md`  
> **Phase:** Phase 2 — Product Discovery & Technical Blueprint  
> **Status:** Ready for Phase 3 Fresh-Session Edge-Case Audit (`/spec-edge-case-verifier`)

---

## 1. Product Discovery & End-to-End MVP Flows

### 1.1 End-to-End User Journeys
- **Flow 1 (Auth — Sign Up / Sign In):** Guest opens `/auth` -> enters email + password -> backend validates via Zod, hashes password, sets `HttpOnly` session cookie -> redirects to `/todos`.
- **Flow 2 (Create & View Activity):** Owner enters title + optional notes on `/todos` -> `POST /api/todos` persists row scoped to `session.userId` -> list updates immediately and persists across page refresh via `GET /api/todos`.
- **Flow 3 (Edit, Toggle Complete & Delete):** Owner checks completion toggle, edits title/notes, or deletes an activity -> `PATCH /api/todos/:id` or `DELETE /api/todos/:id` verifies ownership (`id AND user_id`) -> UI updates with optimistic rollback on error.
- **Flow 4 (Set & Trigger Alarm):** Owner selects a future local date/time -> client converts to ISO-8601 UTC and sends `PATCH /api/todos/:id/alarm` -> backend enforces `alarm_at > now(UTC)` (`BC-01`) -> client polls/ticks every 30s for due incomplete activities and shows a dismissible in-app alert banner (`BC-03`, `BC-05`).

### 1.2 Screen UI State Matrix
| Screen / View | Loading | Empty | Success | Validation Error | Server / Network Error |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `/auth` (Login / Register) | Disabled submit + spinner | Clean sign-in form | Redirects to `/todos` | Inline email/password error (`400`/`409`) | Banner ("Unable to reach server — retry") |
| `/todos` (Main Workspace) | 3-row skeleton list | "No activities yet" + focus primary input | Sorted list + alarm badges + due banner | Inline title/alarm error (`400`) | Dismissible top alert + Retry button |

### 1.3 Scope Boundaries & Traceability Matrix
- **In MVP Scope:** `FR-01` through `FR-07`, `NFR-01` through `NFR-05`, `BC-01` through `BC-05`.
- **Deferred to MLP:** `FR-08` (Recurring alarms & custom color tags), closed-browser Web Push / SMS / Email alerts, collaborative lists, drag-and-drop manual ordering.

| Requirement ID | Mapped API Route(s) / Logic | Mapped UI Component(s) | Target Slice |
| :--- | :--- | :--- | :--- |
| `NFR-05` | `GET /api/health`, lint/TS/build configs | App shell | Slice 0 |
| `FR-07`, `NFR-01` | `POST /api/auth/register`, `/login`, `/logout`, `GET /api/auth/me` | `AuthPage.tsx`, `AuthGuard.tsx` | Slice 1 (Custom Auth) |
| `FR-01`, `FR-02`, `BC-02` | `POST /api/todos`, `GET /api/todos` | `TodoCreateForm.tsx`, `TodoList.tsx` | Slice 2 (CRUD A) |
| `FR-03`, `FR-04`, `BC-03` | `PATCH /api/todos/:id`, `DELETE /api/todos/:id` | `TodoItemRow.tsx`, `TodoEditModal.tsx` | Slice 3 (CRUD B) |
| `FR-05`, `FR-06`, `BC-01`, `BC-04`, `BC-05` | `PATCH /api/todos/:id/alarm` + UTC validator | `AlarmPicker.tsx`, `DueAlarmBanner.tsx`, `useAlarmWatcher.ts` | Slice 4 (Custom Alarm) |

---

## 2. System Architecture Visualization

```mermaid
flowchart LR
    UI["React + Vite Client (Lucide Icons + Alarm Ticker)"] --> API["Express + TypeScript REST API"]
    API --> Auth["Session Auth Middleware (HttpOnly Cookie)"]
    API --> Valid["Zod Runtime Validators"]
    Valid --> Svc["Todo & Alarm Domain Services"]
    Svc --> DB[("PostgreSQL + Drizzle ORM")]
```

### Component Responsibilities
- **React + Vite Client:** Renders `/auth` and `/todos`, manages all 5 UI states, converts browser local picker timestamps to UTC ISO-8601, and checks due incomplete alarms every 30 seconds.
- **Express REST API:** Handles routing, CORS, `HttpOnly` cookie sessions, Zod payload validation, and uniform error envelopes.
- **Todo & Alarm Services:** Enforces `user_id` ownership isolation, title/note trimming and length limits (`BC-02`), future-only UTC alarms (`BC-01`), and alarm suppression on completion (`BC-03`).
- **PostgreSQL + Drizzle ORM:** Persists `users` and `todos` with strict `NOT NULL`, `UNIQUE`, and `ON DELETE CASCADE` constraints.

---

## 3. Tech Stack, Tooling & Environment Variables

| Layer | Locked Choice | Notes |
| :--- | :--- | :--- |
| Frontend | React 19 + Vite + TypeScript + Tailwind CSS | Icons strictly via `lucide-react` |
| Backend | Node.js + Express + TypeScript | Strict `tsc --noEmit` |
| Database / ORM | PostgreSQL 16 + Drizzle ORM + `drizzle-kit` | Append-only SQL migrations |
| Runtime Validation | `Zod` | Shared schemas for request validation |
| Auth & Crypto | `bcryptjs` + signed `HttpOnly` JWT session cookie | Never return `password_hash` |
| Linter & Build | `OXlint` + `tsc --noEmit` + Vite/TS production build | Zero suppressions permitted |
| API Verification | `curl.exe` + `scripts/verify-api.ps1` | Saved during Phase 5 |

### Required `.env` Variables (Placeholders Only)
```dotenv
PORT=3001
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/todo_alarm_dev"
JWT_SECRET="replace-with-32-plus-char-random-secret"
CORS_ORIGIN="http://localhost:5173"
NODE_ENV="development"
```

---

## 4. Database Schema & API Contracts

### 4.1 Entity Relationship Diagram
```mermaid
erDiagram
    USERS ||--o{ TODOS : owns
    USERS {
        uuid id PK
        varchar email UK
        varchar password_hash
        timestamptz created_at
    }
    TODOS {
        uuid id PK
        uuid user_id FK
        varchar title
        text notes
        boolean is_completed
        timestamptz alarm_at
        boolean alarm_dismissed
        timestamptz created_at
        timestamptz updated_at
    }
```

### 4.2 Table Definitions & Constraints
| Table | Column | Type | Constraints / Defaults |
| :--- | :--- | :--- | :--- |
| `users` | `id` | `uuid` | `PK`, `DEFAULT gen_random_uuid()` |
| `users` | `email` | `varchar(255)` | `NOT NULL`, `UNIQUE` (stored lowercase, trimmed) |
| `users` | `password_hash` | `varchar(255)` | `NOT NULL` |
| `todos` | `id` | `uuid` | `PK`, `DEFAULT gen_random_uuid()` |
| `todos` | `user_id` | `uuid` | `NOT NULL`, `FK -> users.id ON DELETE CASCADE`, indexed |
| `todos` | `title` | `varchar(120)` | `NOT NULL` (trimmed 1..120 chars) |
| `todos` | `notes` | `text` | `NULLABLE` (max 2,000 chars) |
| `todos` | `is_completed` | `boolean` | `NOT NULL DEFAULT false` |
| `todos` | `alarm_at` | `timestamptz` | `NULLABLE` (ISO-8601 UTC) |
| `todos` | `alarm_dismissed` | `boolean` | `NOT NULL DEFAULT false` |

### 4.3 Standard JSON Error Envelope
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request payload",
    "details": [{ "field": "alarm_at", "issue": "Alarm must be in the future (UTC)" }]
  }
}
```

### 4.4 API Route Contracts
| Method | Path | Auth & Ownership Rule | Request Schema | Success Response | Error Codes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | None | `200` `{ "ok": true }` | `500` |
| `POST` | `/api/auth/register` | Public | `{ email, password(>=8) }` | `201` `{ user: { id, email } }` + cookie | `400`, `409` |
| `POST` | `/api/auth/login` | Public | `{ email, password }` | `200` `{ user: { id, email } }` + cookie | `400`, `401` |
| `POST` | `/api/auth/logout` | Authenticated | None | `200` `{ ok: true }` (clears cookie) | `401` |
| `GET` | `/api/auth/me` | Authenticated | None | `200` `{ user: { id, email } }` | `401` |
| `POST` | `/api/todos` | Authenticated (`user_id = session.id`) | `{ title(1..120), notes?(<=2000) }` | `201` `{ todo }` | `400`, `401` |
| `GET` | `/api/todos` | Authenticated (`WHERE user_id = session.id`) | None | `200` `{ todos: [...] }` | `401` |
| `PATCH` | `/api/todos/:id` | Authenticated + Owner (`id AND user_id`) | `{ title?, notes?, is_completed? }` | `200` `{ todo }` | `400`, `401`, `404` |
| `DELETE` | `/api/todos/:id` | Authenticated + Owner (`id AND user_id`) | None | `200` `{ deleted: true, id }` | `400`, `401`, `404` |
| `PATCH` | `/api/todos/:id/alarm` | Authenticated + Owner (`id AND user_id`) | `{ alarm_at: isoUtcFuture \| null, alarm_dismissed?: boolean }` | `200` `{ todo }` | `400`, `401`, `404` |

---

## 5. Folder Structure

```text
todo-alarm-app/
├── REQUIREMENTS.md
├── SPEC.md
├── .env.example
├── .gitignore
├── scripts/
│   └── verify-api.ps1
├── backend/
│   └── src/
│       ├── index.ts
│       ├── db/
│       │   ├── client.ts
│       │   ├── schema.ts
│       │   └── migrations/
│       ├── middleware/
│       │   ├── requireAuth.ts
│       │   └── errorHandler.ts
│       ├── schemas/
│       │   ├── auth.schema.ts
│       │   └── todo.schema.ts
│       ├── services/
│       │   ├── auth.service.ts
│       │   └── todo.service.ts
│       └── routes/
│           ├── health.routes.ts
│           ├── auth.routes.ts
│           └── todo.routes.ts
└── frontend/
    └── src/
        ├── api/client.ts
        ├── hooks/
        │   ├── useAuth.ts
        │   ├── useTodos.ts
        │   └── useAlarmWatcher.ts
        ├── components/
        │   ├── TodoCreateForm.tsx
        │   ├── TodoList.tsx
        │   ├── TodoItemRow.tsx
        │   ├── AlarmPicker.tsx
        │   └── DueAlarmBanner.tsx
        └── pages/
            ├── AuthPage.tsx
            └── TodosPage.tsx
```

---

## 6. Coding Guardrails
1. **Runtime Validation:** Validate every body and UUID `:id` param with Zod; malformed UUIDs must return `400`, never `500`.
2. **AuthZ & Ownership:** Every `todos` query filters by `AND user_id = req.user.id`; never return `password_hash` from any auth endpoint.
3. **Zero Silent Shortcuts:** No `any`, `@ts-ignore`, `@ts-expect-error`, `eslint-disable`, or weakened curl assertions.
4. **2–3 Retry Cap:** Pause for human diagnosis or revert to the last clean slice commit after 2–3 failed fix loops.
5. **Spec Sync:** Update `SPEC.md` immediately if any slice adjusts a column or payload shape.

---

## 7. Vertical Slice Plan (`Slice 0 -> Slice 4`)

### Slice 0: Bootstrap ("Walking Skeleton")
- **Goal:** Prove repo, linting, TS build, DB tables, and `/api/health` work cleanly.
- **Mapped Requirements:** `NFR-05`
- **Owned Files/Routes:** Workspace configs, `.env`, `.gitignore`, `db/schema.ts`, migrations, `GET /api/health`, blank Vite app shell.
- **Curl Cases:** `GET /api/health` -> `200 {"ok":true}`; `GET /api/unknown` -> `404` error envelope.
- **Checkpoint:** `OXlint` + `tsc` + `build` + `curl` pass -> `git commit` (`chore: slice 0 bootstrap`).

### Slice 1: Authentication (Custom 1-Goal Non-CRUD Slice)
- **Goal:** Enable private per-user accounts before creating protected TODO items.
- **Mapped Requirements:** `FR-07`, `NFR-01`
- **Owned Files/Routes:** `auth.schema.ts`, `auth.service.ts`, `auth.routes.ts`, `requireAuth.ts`, `AuthPage.tsx`, `useAuth.ts`.
- **Curl Cases:** `POST /api/auth/register` -> `201`; duplicate email -> `409`; bad password on `/login` -> `401`; `/api/auth/me` without cookie -> `401`, with cookie -> `200`.
- **Checkpoint:** Live signup/login/refresh check + `lint` + `tsc` + `curl` -> `git commit` (`feat: slice 1 user authentication`).

### Slice 2 & Slice 3: TODO Activities (CRUD 2-Slice Split + Parallelism)
- **Slice 2 Backend (`POST` + `GET /api/todos`):**
  - **Mapped Requirements:** `FR-01`, `FR-02`, `NFR-02`, `BC-02`
  - **Curl Cases:** Authenticated `POST` valid todo -> `201`; empty/whitespace title -> `400`; unauthenticated `GET` -> `401`; authenticated `GET` -> `200` returning only owner's items.
- **Parallel Lane (once Slice 2 `curl` passes):**
  - *Frontend (Disjoint files):* Build `TodoCreateForm.tsx`, `TodoList.tsx`, `TodosPage.tsx` (all 5 states, Lucide icons only via `/design-taste-frontend` + `/lucide-icons-only`).
  - *Backend (Disjoint files):* Build **Slice 3** (`PATCH /api/todos/:id` + `DELETE /api/todos/:id` with ownership check & `BC-03` alarm suppression on completion).
- **Slice 3 Completion:**
  - **Mapped Requirements:** `FR-03`, `FR-04`, `BC-03`
  - **Curl Cases:** Owner `PATCH` title/completion -> `200`; second user's `PATCH`/`DELETE` on first user's todo -> `404`; invalid UUID -> `400`; owner `DELETE` -> `200`.
  - Wire Edit/Toggle/Delete UI (`TodoItemRow.tsx`) -> live click-through -> quick check (`lint` + `tsc` + `curl`) -> `git commit` (`feat: slice 2-3 todo crud`).

### Slice 4: Activity Alarms (Custom 1-Goal Non-CRUD Slice)
- **Goal:** Allow setting/clearing future UTC alarms and triggering dismissible in-app alerts when due.
- **Mapped Requirements:** `FR-05`, `FR-06`, `BC-01`, `BC-04`, `BC-05`
- **Owned Files/Routes:** `PATCH /api/todos/:id/alarm`, `AlarmPicker.tsx`, `DueAlarmBanner.tsx`, `useAlarmWatcher.ts`.
- **Curl Cases:** Future ISO-8601 UTC timestamp -> `200`; past timestamp -> `400`; non-ISO malformed string -> `400`; `null` clears alarm -> `200`; dismiss sets `alarm_dismissed: true` -> `200`.
- **Checkpoint:** Set alarm 1 minute ahead in browser -> verify due banner fires & dismisses cleanly -> `lint` + `tsc` + `curl` -> `git commit` (`feat: slice 4 activity alarms`).
