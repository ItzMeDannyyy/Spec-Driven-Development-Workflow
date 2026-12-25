# Technical Specification: <Project Name>

> **Source of Truth:** Derived from `REQUIREMENTS.md`  
> **Phase:** Phase 2 — Product Discovery & Technical Blueprint  
> **Status:** Draft / Pending Phase 3 Edge-Case Audit

---

## 1. Product Discovery & End-to-End MVP Flows

### 1.1 End-to-End User Journeys
- **Flow 1 (<Core Journey Name>):** Entry -> User Action -> Runtime Validation & Persistence -> UI Feedback.
- **Flow 2 (<Secondary Journey Name>):** Entry -> User Action -> Runtime Validation & Persistence -> UI Feedback.

### 1.2 Screen UI State Matrix
| Screen / View | Loading | Empty | Success | Validation Error | Server / Network Error |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `<Primary Screen>` | Skeleton / spinner | Empty message + primary CTA | Rendered data + actions | Inline field messages (`400`) | Dismissible error banner + Retry |

### 1.3 Scope Boundaries & Traceability Matrix
- **In MVP Scope:** `<FR-01..FR-n, NFR-01..NFR-n, BC-01..BC-n>`
- **Deferred to MLP:** `<MLP/Later items kept strictly out of MVP slices>`

| Requirement ID | Mapped API Route(s) / Logic | Mapped UI Component(s) | Target Slice |
| :--- | :--- | :--- | :--- |
| `FR-01` | `POST /api/...` | `<FormComponent>` | Slice 1 |
| `BC-01` | Runtime validator (`zod`) | Inline form error | Slice 1 |

---

## 2. System Architecture Visualization

```mermaid
flowchart LR
    Client["Web Client (UI & Typed API Client)"] --> API["Backend REST API (Auth + Runtime Validation)"]
    API --> Service["Domain Services & Business Rules"]
    Service --> DB[("Database (ORM + Migrations)")]
```

### Component Responsibilities
- **Web Client:** Renders screens, manages all 5 UI states, submits typed requests.
- **Backend API:** Authenticates sessions, validates external payloads at runtime, enforces ownership (anti-IDOR), formats error envelopes.
- **Domain Services:** Implements business invariants (`BC-xx`) decoupled from HTTP transport.
- **Database:** Enforces schema constraints (`NOT NULL`, `UNIQUE`, `FK` cascades) and durable persistence.

---

## 3. Tech Stack, Tooling & Environment Variables

| Layer | Locked Choice | Notes |
| :--- | :--- | :--- |
| Frontend | `<e.g., React + Vite + TypeScript>` | Strict TS mode |
| Backend | `<e.g., Express / Fastify / Hono + TypeScript>` | Typed route handlers |
| Database / ORM | `<e.g., PostgreSQL / SQLite + Drizzle / Prisma>` | Append-only migrations |
| Runtime Validation | `Zod` | Required on every external input |
| Linter & Type-Check | `OXlint` or `ESLint` + `tsc --noEmit` | Zero suppressions allowed |
| API Verification | `curl.exe` + `scripts/verify-api.ps1` (or `.mjs`) | Repeatable regression suite |

### Required `.env` Variables (Placeholders Only)
```dotenv
PORT=3000
DATABASE_URL="postgresql://user:password@localhost:5432/app_dev"
SESSION_SECRET="replace-with-32-char-random-secret"
CORS_ORIGIN="http://localhost:5173"
```

---

## 4. Database Schema & API Contracts

### 4.1 Entity Relationship Diagram
```mermaid
erDiagram
    USERS ||--o{ RESOURCES : owns
    USERS {
        uuid id PK
        string email UK
        string password_hash
        timestamp created_at
    }
    RESOURCES {
        uuid id PK
        uuid user_id FK
        string title
        timestamp created_at
    }
```

### 4.2 Table Definitions & Constraints
| Table | Column | Type | Constraints / Defaults |
| :--- | :--- | :--- | :--- |
| `users` | `id` | `uuid` | `PK`, default random UUID |
| `users` | `email` | `varchar(255)` | `NOT NULL`, `UNIQUE`, lowercase |
| `resources` | `user_id` | `uuid` | `NOT NULL`, `FK -> users.id ON DELETE CASCADE` |

### 4.3 Standard JSON Error Envelope
Every non-2xx response must follow this exact structure:
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human-readable error summary",
    "details": [{ "field": "title", "issue": "Title is required" }]
  }
}
```

### 4.4 API Route Contracts
| Method | Path | Auth & Ownership Rule | Request Schema | Success Response | Error Codes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | None | `200` `{ "ok": true }` | `500` |
| `POST` | `/api/<resource>` | Authenticated (`user_id` from session) | `{ title: string(1..120) }` | `201` `{ id, ... }` | `400`, `401` |
| `GET` | `/api/<resource>` | Authenticated (`WHERE user_id = session.id`) | Optional query filters | `200` `{ items: [...] }` | `401` |
| `PATCH` | `/api/<resource>/:id` | Authenticated + Owner (`id AND user_id`) | Partial validated payload | `200` `{ id, ... }` | `400`, `401`, `403`/`404` |
| `DELETE` | `/api/<resource>/:id` | Authenticated + Owner (`id AND user_id`) | None | `200` `{ deleted: true }` | `401`, `403`/`404` |

---

## 5. Folder Structure

```text
<project-root>/
├── REQUIREMENTS.md
├── SPEC.md
├── .env.example
├── .gitignore
├── scripts/
│   └── verify-api.ps1              # Saved repeatable Phase 5 regression script
├── backend/
│   └── src/
│       ├── index.ts                # Server entrypoint & middleware
│       ├── db/                     # Schema, client & migrations
│       ├── middleware/             # Auth guard, error handler
│       ├── schemas/                # Zod runtime validators
│       ├── services/               # Domain & ownership logic
│       └── routes/                 # HTTP controllers (health + resources)
└── frontend/
    └── src/
        ├── api/                    # Typed HTTP client
        ├── components/             # UI components (Lucide icons only)
        ├── hooks/                  # Data & mutation state hooks
        └── pages/                  # Views covering all 5 UI states
```

---

## 6. Coding Guardrails
1. **Runtime Validation:** Validate every request body, param, and query at runtime (Zod); never trust TypeScript types at HTTP boundaries.
2. **AuthZ & Anti-IDOR:** Every protected query must scope by authenticated `user_id`; never expose password hashes or internal tokens in API responses.
3. **Zero Silent Shortcuts:** Never use `any`, `@ts-ignore`, `@ts-expect-error`, `eslint-disable`, or weakened test checks to force green builds.
4. **2–3 Retry Circuit Breaker:** If a build/lint/test fix loops 2–3 attempts without resolving cleanly, pause for human diagnosis or `git reset` to the last slice commit.
5. **Spec Sync Rule:** If implementation requires changing a DB column or API contract, update `SPEC.md` before starting the next slice.

---

## 7. Vertical Slice Plan (`Slice 0 -> Slice n`)

### Slice 0: Foundation ("Walking Skeleton")
- **Goal:** Prove repo plumbing, linting, type-checking, DB connection, and HTTP health check work end-to-end before writing features.
- **Mapped Requirements:** `NFR-05`
- **Owned Files/Routes:** Repo configs, `.env`, `.gitignore`, DB migrations, `GET /api/health`, blank app shell.
- **Curl Cases:** `GET /api/health` -> `200 {"ok":true}`; `GET /api/nonexistent` -> `404` JSON envelope.
- **Done Gate:** `lint` + `tsc` + `build` + `curl` pass -> `git commit` (`chore: slice 0 project bootstrap`).

### Slice 1 & Slice 2: `<Primary CRUD Resource>` (2-Slice Split + Parallelism)
- **Slice 1 Backend (`POST` + `GET`):**
  - **Mapped Requirements:** `FR-01`, `FR-02`, `NFR-01`, `NFR-02`
  - **Curl Cases:** Valid `POST` -> `201`; empty/invalid payload -> `400`; unauthenticated -> `401`; `GET` list -> `200`.
- **Parallel Lane (once Slice 1 `curl` passes):**
  - *Frontend (Disjoint files):* Build Slice 1 Create & View UI (all 5 states, Lucide icons only).
  - *Backend (Disjoint files):* Build **Slice 2** (`PATCH` & `DELETE` routes with ownership check).
- **Slice 2 Completion:**
  - **Mapped Requirements:** `FR-03`, `FR-04`
  - **Curl Cases:** Valid `PATCH`/`DELETE` -> `200`; missing/wrong-owner ID -> `404`/`403`; invalid body -> `400`.
  - Wire Edit/Delete UI -> live UI click-through -> quick check (`lint` + `tsc` + `curl`) -> `git commit`.

### Slice 3: `<Custom Non-CRUD 1-Goal Feature>` (e.g., Auth / Alarms / Search)
- **Goal:** Focused 1-goal vertical slice for non-CRUD capability.
- **Mapped Requirements:** `<FR-xx, BC-xx>`
- **Execution:** Backend/logic -> `/api-curl-verifier` (happy + >=1 negative case) -> UI wiring -> live check -> `lint` + `tsc` -> `git commit`.
