---
name: design-taste-frontend
description: >-
  Use in Phase 4 (parallel UI slice implementation) and Phase 6 (MLP visual
  polish) of the Spec-Driven Development (SDD) workflow to build clean,
  non-generic, high-craft frontend interfaces wired to verified SPEC.md API
  contracts with all 5 mandatory UI states (Loading, Empty, Success, Validation
  Error, Server/Network Error), responsive layouts, and in-flight submit guards.
---

# Design Taste Frontend (Phases 4 & 6)

Build clean, intentional, production-grade frontend slices and MLP interfaces — **never generic AI-slop templates** — wired strictly to verified `SPEC.md` API contracts and paired with `/lucide-icons-only`.

## When to Activate
- **Phase 4 (Parallel UI Lane):** After a backend slice passes `/api-curl-verifier` (e.g., Slice A `POST`/`GET` verified -> build Slice A UI in parallel with Slice B backend; then wire Slice B Edit/Delete UI).
- **Phase 4 (Custom 1-Goal Slice UI):** Building Auth, Alarms, Search, or Upload views right after backend/logic verification.
- **Phase 6 (MLP Polish):** Elevating a pushed `DONE MVP` with refined visual hierarchy, micro-interactions, and UX delight without breaking existing contracts.

## Reference Files
- **Per-Slice UI Checklist:** [resources/UI_SLICE_CHECKLIST.md](./resources/UI_SLICE_CHECKLIST.md)
- **Gold-Standard Example:** [examples/todo-alarm-ui-slice.md](./examples/todo-alarm-ui-slice.md)

---

## Summary Mode (`/design-taste-frontend summary`)
If the user invokes `/design-taste-frontend summary` (or asks for a summary/help of this skill), **do NOT write or edit any UI files**. Reply concisely with this overview:
- **Command:** `/design-taste-frontend`
- **Phase & Session Rule:** Phase 4 (Parallel UI Slices) & Phase 6 (MLP Polish) — Per Slice / MLP
- **Purpose:** Builds clean, non-generic, high-craft frontend views wired directly to verified `SPEC.md` API contracts with all 5 mandatory UI states (`Loading`, `Empty`, `Success`, `Validation Error`, `Server/Network Error`), responsive layouts, and anti-double-submit guards.
- **Inputs -> Outputs:** `SPEC.md` UI State Matrix + verified slice APIs -> Production-ready frontend components & typed API hooks
- **Key Gates:** Frontend-only file ownership in parallel CRUD lanes; zero mock leftovers; paired strictly with `/lucide-icons-only`; live UI + `lint`/`tsc`/`build` check before handoff.
- **Example Usage:** `/design-taste-frontend /lucide-icons-only Build the Slice 2 Create & View TODO UI against the verified POST/GET /api/todos contract in SPEC.md.`
- **Next Skill in Flow:** `/git-workflow` (slice commit)

---

## Core Design & Engineering Rules

### 1. Contract-First Wiring (Zero Fake State)
- Read `SPEC.md` (Section 1 UI State Matrix, Section 4 API Contracts & JSON Error Envelope, Section 5 Folder Structure, Section 7 Current Slice).
- Wire directly to the verified backend endpoints using a centralized typed API client (with `credentials: "include"` whenever cookie auth is specified in `SPEC.md`).
- Never leave hardcoded mock arrays in place of real API calls once the slice backend is verified.
- **Parallel-Lane Disjointness:** When running in parallel with a backend slice, edit **frontend files only** (`frontend/src/...`) so there are zero merge/file conflicts.

### 2. All 5 Mandatory UI States on Every Core Screen
Every slice view must explicitly render and handle all five states defined in `SPEC.md`:
1. **Loading:** Lightweight layout-matched skeletons or subtle inline spinners (no sudden layout jumps).
2. **Empty:** Clear, concise empty-state copy paired with a single obvious primary action (e.g., focus the create input or CTA button).
3. **Success:** Crisp, scannable visual hierarchy showing real persisted data that survives full browser refresh.
4. **Validation Error (`400`/`409`):** Map `error.details` from the JSON error envelope to inline field messages while preserving the user's typed input.
5. **Server / Network Error (`500` / offline):** Dismissible error banner with an explicit **Retry** button — never silent failures or raw JSON dumps.

### 3. Anti-Slop Visual Craft Standards
- **Cohesive Palette (60-30-10 or Monochrome Discipline):** Pick one intentional neutral canvas (60%), subtle structural surfaces/borders (30%), and one restrained high-contrast accent (10%). Avoid default purple-gradient cards, rainbow pill badges, and heavy drop shadows.
- **Typography & Spacing Rhythm:** Use clear size/weight hierarchy (page heading, section label, primary row title, muted secondary metadata) on a consistent `4px`/`8px` spacing scale.
- **Strict Icon Discipline:** Pair with `/lucide-icons-only` — use crisp SVG icons from `lucide-react` (or `lucide-react-native`), aligned cleanly (`inline-flex items-center gap-1.5`), and **never use raw Unicode emojis** in UI markup.
- **Responsive Without Overflow:** Every slice view must work cleanly on both desktop (`1440px` / `1024px`) and mobile (`390px`) viewports with no horizontal scrolling or clipped controls.

### 4. Interactive Safety & Accessibility
- **Anti-Double-Submit Guard:** Disable every mutating trigger (`Create`, `Save`, `Delete`, `Dismiss`) and show a concise pending state while its request is in flight (`isPending`).
- **Keyboard & Focus Hygiene:** Forms submit cleanly on `Enter`, modals/popovers dismiss on `Escape`, interactive controls use semantic `<button>` / `<input>` / `<label>` elements with visible focus rings.
- **Optimistic UI (Optional / MLP):** If applying optimistic toggles, always roll back cleanly and display an error toast/banner if the API rejects the mutation.

---

## Procedure

### 1. Lock Slice Scope & Visual Tokens
- Confirm the current slice's UI files, mapped requirements (`FR-xx`, `NFR-04`), and verified API endpoints from `SPEC.md`.
- Reuse the project's existing CSS tokens/theme (or establish clean CSS variables/Tailwind tokens during the first UI slice so every subsequent slice stays visually unified).

### 2. Implement Typed Client, State Hook & Components
- Add/update typed request helpers in `src/api/` matching `SPEC.md` contracts and error envelopes.
- Implement slice components covering all 5 UI states, in-flight locks, Lucide icons, and responsive breakpoints.
- Keep components small, focused, and free of `any`, `@ts-ignore`, or `eslint-disable`.

### 3. Live UI & Static Verification Gate
Before handing off the slice:
1. Run frontend `lint`, `tsc --noEmit`, and production `build`.
2. Perform a live UI walkthrough against the real backend using [resources/UI_SLICE_CHECKLIST.md](./resources/UI_SLICE_CHECKLIST.md):
   - Happy path + full page refresh (confirm persistence).
   - At least 1 validation error path (e.g., blank submit -> inline `400` message).
   - Empty state & mobile viewport check (`390px`).
   - Confirm zero browser console errors and zero Unicode emojis in `.tsx`/`.jsx` files.

### 4. Handoff
- **Phase 4:** Confirm the UI slice passed live verification, `lint`, and `tsc`, ready for quick check and slice commit via **`/git-workflow`**.
- **Phase 6 (MLP):** Confirm polish changes pass `build` and live visual check, and remind to re-run **`/api-curl-verifier`** (`scripts/verify-api.mjs`) so MVP routes stay green.
