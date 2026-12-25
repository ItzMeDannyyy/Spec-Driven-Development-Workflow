# End-to-End Orchestration Runbook — Activity TODO & Alarm App

Shows how **`/sdd-mvp`** coordinates the **Manager (Neon)**, **Fresh Auditors**, and **Fast-Tier Workers (Hydrogen / `flash`)** from initial prompt to pushed **`DONE MVP`**.

---

## Invocation
```text
/sdd-mvp Build a TODO list web app where users can add notes/activities, save them, check them anytime, toggle completion, and set an alarm for an activity.
```

---

## Step-by-Step Orchestration Trace

| Step | Actor (Tier) | Skill Invoked | Action & Parallelism | Gate / Checkpoint |
| :---: | :--- | :--- | :--- | :--- |
| **1** | Manager (`Neon`) | `/requirements-analyst` | Drafts `REQUIREMENTS.md` (`FR-01..FR-08`, `BC-01..BC-05`) in chat. | **Human approves** -> saves `REQUIREMENTS.md` |
| **2** | Manager (`Neon`) | `/product-spec-architect` | Drafts 7-section `SPEC.md` (`Slice 0 -> Slice 4`) in chat. | **Human approves** -> saves `SPEC.md` |
| **3** | Fresh Auditor (`Neon`, isolated) | `/spec-edge-case-verifier` | Audits `SPEC.md` across 7 dimensions -> surfaces `EC-01..EC-05`. | **Human selects fixes** -> Manager patches `SPEC.md` |
| **4** | Backend + Verifier Workers (`flash`) | `/api-curl-verifier` + `/git-workflow` | **Slice 0:** Repo init, Drizzle schema, `GET /api/health` -> `lint` + `tsc` + `build` + `curl` pass. | Manager commits `chore: slice 0 bootstrap` |
| **5** | Backend -> Verifier -> Frontend (`flash`) | `/api-curl-verifier` + `/design-taste-frontend` + `/lucide-icons-only` | **Slice 1 (Custom Auth):** Register/login/logout/me + CORS/cookie flags (`EC-01`) -> `AuthPage.tsx`. | Manager commits `feat: slice 1 user auth` |
| **6a** | Backend -> Verifier (`flash`) | `/api-curl-verifier` | **Slice 2 Backend:** `POST` & `GET /api/todos` verified (`201`, `400`, `401`, `200`). | Unlocks parallel lane |
| **6b** | **PARALLEL:** Frontend (`frontend/**`) + Backend (`backend/**`) (`flash`) | `/design-taste-frontend` + `/lucide-icons-only` | **Disjoint Parallel Execution:** Frontend builds Slice 2 Create/View UI (`5 states`, `EC-04` submit lock) **while** Backend builds Slice 3 `PATCH`/`DELETE /api/todos/:id` (with `EC-03` completion suppression & IDOR checks). | Both report clean with zero file conflicts |
| **6c** | Verifier -> Frontend (`flash`) | `/api-curl-verifier` + `/design-taste-frontend` | Verify Slice 3 routes (including User B IDOR `404`) -> wire Edit/Toggle/Delete UI -> live check. | Manager commits `feat: slice 2-3 todo crud` |
| **7** | Backend -> Verifier -> Frontend (`flash`) | `/api-curl-verifier` + `/design-taste-frontend` + `/lucide-icons-only` | **Slice 4 (Custom Alarm):** `PATCH /api/todos/:id/alarm` (future UTC `BC-01`, dismiss `EC-02`) -> `AlarmPicker` + `DueAlarmBanner`. | Manager commits `feat: slice 4 activity alarms` |
| **8** | Verifier Worker (`flash`) | `/api-curl-verifier` | **Phase 5 Full Gate:** `OXlint` + `tsc` + prod `build` + 21-case `curl` table + saves & runs `scripts/verify-api.mjs` (exit `0`) + live UI pass. | All MVP checks pass |
| **9** | Fresh Auditor (`Neon`, isolated) | `/mvp-diff-cleanup` | Reviews full diff, removes stray logs/mocks/temp cookies, re-runs `lint` + `tsc` + `build` + `node scripts/verify-api.mjs` (exit `0`). | Post-cleanup 100% green |
| **10** | Manager (`Neon`) | `/git-skills` (`dev:push`) | Confirms push with developer -> commits, archives release notes, pushes **`DONE MVP`** -> ready for **Phase 6 (MLP)**. | **`DONE MVP` SHIPPED** |
