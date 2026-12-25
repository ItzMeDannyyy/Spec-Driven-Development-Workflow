---
name: api-curl-verifier
description: >-
  Use in Phase 4 (per-slice backend verification), Phase 5 (final MVP API audit
  and post-cleanup re-verification), and Phase 6 (MLP regression checks) to
  test backend API routes via real curl requests, output a Markdown evidence
  table with at least 1 negative error case per route, and save a repeatable
  API regression script.
---

# API Curl Verifier (Phases 4, 5 & 6)

Verify backend API endpoints with **real HTTP execution via `curl`**, output an evidence table covering both happy and negative paths (including AuthZ/IDOR checks), and persist a repeatable cross-platform regression script for post-cleanup and MLP verification.

## When to Activate
- **Phase 4 (Per-Slice Mode):** At the end of any backend slice (Slice 0 `GET /api/health`, CRUD Slice A `POST`/`GET`, CRUD Slice B `PATCH`/`PUT`/`DELETE`, or custom 1-goal slices) before starting parallel UI work or committing.
- **Phase 5 (MVP Wrap-Up Mode):** During final MVP verification to audit every route in `SPEC.md` and save a repeatable regression script (`scripts/verify-api.mjs` or `scripts/verify-api.ps1`).
- **Phase 5 & 6 (Regression Mode):** Immediately after Fresh-Session `git diff` cleanup and whenever MLP changes could affect existing MVP routes.

## Reference Files
- **Evidence Table Template:** [resources/EVIDENCE_TABLE.template.md](./resources/EVIDENCE_TABLE.template.md)
- **Repeatable Script Template (Cross-Platform Node ESM):** [resources/verify-api.template.mjs](./resources/verify-api.template.mjs)
- **Gold-Standard Example:** [examples/todo-alarm-api-verification.md](./examples/todo-alarm-api-verification.md)

---

## Summary Mode (`/api-curl-verifier summary`)
If the user invokes `/api-curl-verifier summary` (or asks for a summary/help of this skill), **do NOT run HTTP requests or write any files**. Reply concisely with this overview:
- **Command:** `/api-curl-verifier`
- **Phase & Session Rule:** Phase 4 (Per-Slice), Phase 5 (Full MVP & Post-Cleanup), Phase 6 (MLP Regression) — Standard session
- **Purpose:** Executes real `curl.exe` / `curl` requests against backend routes, outputs a Markdown evidence table with happy + >=1 negative error case per route (including AuthZ/IDOR), and saves a repeatable cross-platform `scripts/verify-api.mjs` regression script.
- **Inputs -> Outputs:** `SPEC.md` API contracts + live backend -> Markdown Evidence Table (+ `scripts/verify-api.mjs` in Phase 5)
- **Key Gates:** Never fabricates outputs; never weakens assertions on `500`/IDOR bugs; mandatory >=1 negative case per route (`400`/`401`/`403`/`404`/`409`).
- **Example Usage:** `/api-curl-verifier Verify Slice 1 routes against SPEC.md with real curl requests and at least 1 negative case per route.`
- **Next Skill in Flow:** `/design-taste-frontend` (Phase 4 parallel UI) or `/mvp-diff-cleanup` (Phase 5)

---

## Strict Integrity Rules
1. **Never fabricate responses:** Every status code and response body in the evidence table must come directly from an actual executed HTTP request.
2. **Never weaken expectations to hide bugs:** If a route returns `500` instead of `400`, leaks sensitive fields (e.g., `password_hash`), or allows cross-user access (IDOR), mark the row **FAIL** and report the real defect.
3. **Mandatory negative testing:** Every route in scope must include **at least 1 negative/error case** (`400` malformed payload/ID, `401` unauthenticated, `403`/`404` wrong-owner IDOR, `404` missing ID, or `409` duplicate conflict) — never happy-path-only.
4. **Retry Cap:** If fixing failing endpoints loops 2–3 times without resolving cleanly, stop and report the root cause for human diagnosis.

---

## Procedure

### 1. Discover Routes & Build the Dependency-Ordered Matrix
- Read `SPEC.md` (Section 4 API Route Table & Section 7 Slice Plan) and the implemented route handlers in scope.
- Order test cases so stateful dependencies flow cleanly:
  1. `GET /api/health` (+ `404` unknown route envelope check)
  2. Auth routes (register User A, duplicate `409`, login bad password `401`, `/me` unauth `401` vs. auth `200`)
  3. Resource Create (`POST` valid -> capture `id`; invalid/empty -> `400`; unauthenticated -> `401`)
  4. Resource Read (`GET` list/detail -> verify created item present; missing/invalid ID -> `404`/`400`)
  5. Resource Mutate & Ownership (`PATCH`/`PUT`/`DELETE` valid -> `200`; **User B attempting to access/mutate User A's record -> `403`/`404` IDOR check**; invalid body -> `400`)
  6. Custom routes (e.g., alarms: future UTC -> `200`, past timestamp -> `400`, dismiss -> `200`)
  7. Logout (`401` without session, `200` with session -> `/me` now `401`)

### 2. Execute Real `curl` Requests (Cross-Platform Safe)
- **Windows PowerShell:**
  - Always invoke **`curl.exe`** (never PowerShell's `curl` alias for `Invoke-WebRequest`).
  - Pass JSON reliably via temporary file (`--data-binary @payload.json`) or properly escaped strings, with `-H "Content-Type: application/json"`.
  - Capture status codes cleanly with `-sS -w "\nHTTP_STATUS:%{http_code}"`.
  - Persist `HttpOnly` session cookies across calls using `-c cookies-a.txt` / `-b cookies-a.txt` (and a separate `cookies-b.txt` for second-user IDOR tests).
- **Linux / macOS:**
  - Use `curl -sS -w "\nHTTP_STATUS:%{http_code}"` with `-c /tmp/cookies-a.txt` / `-b /tmp/cookies-a.txt`.
- **Local Server Lifecycle (Sandboxed Shells):**
  - If the server is not already running, start it, poll `/api/health` until ready, run the full `curl` batch, and cleanly stop the server process inside the **same command**.
- **Cleanup:** Delete temporary test records (or run against an isolated test DB) and remove temporary `cookies-*.txt` / `payload.json` files when finished.

### 3. Output the Markdown Evidence Table
Report all observed results using [resources/EVIDENCE_TABLE.template.md](./resources/EVIDENCE_TABLE.template.md):
- Truncate long JSON bodies cleanly while keeping HTTP status codes, primary IDs, and error envelope codes visible.
- If any row is **FAIL**, append a concise **Failures & Root-Cause Summary** listing the failing route, observed vs. expected behavior, and likely culprit file.

### 4. Save & Run Repeatable Regression Script (Phase 5 / Wrap-Up Mode)
During Phase 5 (or whenever requested):
1. Create a repeatable verification script in the project — prefer **`scripts/verify-api.mjs`** (zero-dependency Node.js ESM using [resources/verify-api.template.mjs](./resources/verify-api.template.mjs), runs identically on Windows, Linux, and macOS) or `scripts/verify-api.ps1` if PowerShell-only is requested.
2. Parameterize `BASE_URL` (defaulting to the local server URL from `SPEC.md`).
3. Assert both **HTTP status codes** and **key response JSON fields** (plus error envelope codes on negative cases) for every MVP route.
4. Print a concise pass/fail summary and exit with **code `0` on full pass** and **non-zero on any failure**.
5. Execute the saved script once right away to verify it runs cleanly and exits `0`.

### 5. Self-Verification Checklist
- [ ] Every row in the evidence table came from a real executed HTTP request (zero fabricated outputs).
- [ ] Every route in scope has both happy-path and >=1 negative error case (`400`/`401`/`403`/`404`/`409`).
- [ ] Protected routes include an ownership / anti-IDOR verification case when multi-user auth exists.
- [ ] Temporary cookie/payload files and test records were cleaned up.
- [ ] *(Phase 5)* Repeatable script is saved and confirmed passing with exit code `0`.

### 6. Handoff
- **Per-Slice Mode (Phase 4):** Confirm all slice routes passed so the team can launch parallel UI work (`/design-taste-frontend` + `/lucide-icons-only`) or run `lint + tsc` and commit via `/git-workflow`.
- **MVP Wrap-Up Mode (Phase 5):** Confirm the saved script path (`scripts/verify-api.mjs`) so it can be re-run immediately after **Fresh-Session `git diff` Cleanup** and throughout **Phase 6 (MLP)**.
