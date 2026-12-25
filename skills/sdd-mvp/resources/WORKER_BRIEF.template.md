# Worker Assignment Brief Template (Manager -> Child Worker)

Use this template whenever the Manager (`Neon`) delegates a slice or verification task to a fast-tier worker (`flash` / `Hydrogen`) or Fresh Auditor (`inherit` / `Neon`).

```markdown
## Role & Goal
- **Worker Role:** `<Backend Worker | Frontend Worker | Verifier Worker | Fresh Auditor>`
- **Current Phase / Slice:** `<e.g., Phase 4 — Slice 2 Parallel Lane>`
- **Single Clear Goal:** `<Exact deliverable expected>`

## Source of Truth
- Read `SPEC.md` sections: `<e.g., Section 4.4 API Contracts, Section 6 Guardrails, Section 7 Slice 2>`
- Follow skill(s): `<e.g., design-taste-frontend, lucide-icons-only>`

## Strict File Boundaries (Disjoint Parallel Ownership)
- **Files You MAY Create/Edit:** `<e.g., frontend/src/**>`
- **Files You MUST NOT Touch:** `<e.g., backend/**, SPEC.md, REQUIREMENTS.md>`

## Mandatory Guardrails
- Zero `any`, `@ts-ignore`, `@ts-expect-error`, or `eslint-disable` shortcuts.
- Zero raw Unicode emojis in UI markup (Lucide icons only).
- Runtime validate all inputs (Zod) and scope protected queries by `user_id`.
- **Retry Cap:** If blocked after 2–3 fix attempts, STOP and escalate exact errors to Manager instead of hacking around checks.

## Done Criteria & Report Format
Return a concise summary containing:
1. Files created/modified.
2. Exact verification commands run (`lint`, `tsc`, `build`, `curl` evidence table) and their real outputs.
3. Any contract discrepancy spotted that requires a `SPEC.md` update.
```
