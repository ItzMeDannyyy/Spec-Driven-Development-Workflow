# Spec-Driven Development Workflow (SDD-AI-Skills v3)

A personal library of modular AI agent skills implementing the **Spec-Driven Development (SDD) AI Workflow (v3)** — a structured, slice-based engineering workflow for greenfield Full-Stack development from raw idea to verified **MVP**, and onward to an **MLP (Minimum Lovable Product)**.

Full playbook, visual flowchart, guardrails, and end-to-end command examples:
* [SDD-AI-Workflow-v3.pdf](./docs/SDD-AI-Workflow-v3.pdf)
* [SDD-AI-Workflow-v3.docx](./docs/SDD-AI-Workflow-v3.docx)

---

## Repository Structure

```text
Spec-Driven-Development-Workflow/
├── README.md
├── docs/
│   ├── SDD-AI-Workflow-v3.pdf          # Visual flowchart, playbook & command examples
│   └── SDD-AI-Workflow-v3.docx         # Editable Word version (JetBrains Mono)
└── skills/
    ├── requirements-analyst/           # Phase 1: FR, NFR, BC -> REQUIREMENTS.md
    │   ├── SKILL.md
    │   ├── resources/REQUIREMENTS.template.md
    │   └── examples/todo-alarm-requirements.md
    ├── product-spec-architect/         # Phase 2: Architecture, DB, Slice 0..n -> SPEC.md
    │   ├── SKILL.md
    │   ├── resources/SPEC.template.md
    │   └── examples/todo-alarm-spec.md
    ├── spec-edge-case-verifier/        # Phase 3: Fresh-session 7-dimension spec audit
    │   ├── SKILL.md
    │   ├── resources/AUDIT_REPORT.template.md
    │   └── examples/todo-alarm-audit.md
    ├── api-curl-verifier/              # Phases 4-6: Real curl table + verify-api.mjs
    │   ├── SKILL.md
    │   ├── resources/EVIDENCE_TABLE.template.md
    │   ├── resources/verify-api.template.mjs
    │   └── examples/todo-alarm-api-verification.md
    ├── design-taste-frontend/          # Phases 4 & 6: 5-state anti-slop UI slices
    │   ├── SKILL.md
    │   ├── resources/UI_SLICE_CHECKLIST.md
    │   └── examples/todo-alarm-ui-slice.md
    ├── lucide-icons-only/              # Phases 4 & 6: Strict Lucide SVG icons (no emojis)
    │   ├── SKILL.md
    │   └── resources/ICON_MAPPING.md
    ├── git-workflow/                   # Phases 4-6: Slice commits, rollover & promotion
    │   ├── SKILL.md
    │   ├── resources/commit-template.md
    │   └── references/branching-cheatsheet.md
    ├── mvp-diff-cleanup/               # Phase 5: Fresh-session diff cleanup + re-verify
    │   ├── SKILL.md
    │   ├── resources/CLEANUP_REPORT.template.md
    │   └── examples/todo-alarm-diff-cleanup.md
    ├── git-skills/                     # Phases 5 & 6: dev:push, merge:dev, feature:push
    │   ├── SKILL.md
    │   ├── scripts/run-gates.mjs
    │   └── scripts/archive-log.mjs
    └── sdd-mvp/                        # Master orchestrator (Manager + parallel workers)
        ├── SKILL.md
        ├── resources/WORKER_BRIEF.template.md
        └── examples/todo-alarm-orchestration-runbook.md
```

Every folder inside `skills/<name>/` containing a `SKILL.md` automatically registers as a `/<name>` slash command once imported.

> **Built-In Quick Help:** Every skill supports **`/<skill-name> summary`** (for example, `/requirements-analyst summary` or `/sdd-mvp summary`) to print a concise overview of its phase, session rule, gates, and example usage without starting the workflow or modifying any files.

---

## Skills Overview

| Phase | Slash Command | Session Rule | Output / Role |
| :--- | :--- | :--- | :--- |
| **Phase 1** | `/requirements-analyst` | Standard | Generates `REQUIREMENTS.md` (FR, NFR, BC, acceptance criteria, assumptions) |
| **Phase 2** | `/product-spec-architect` | Standard | Generates `SPEC.md` (flows, Mermaid arch, stack, DB/API contracts, Slice `0..n`) |
| **Phase 3** | `/spec-edge-case-verifier` | **Fresh Session** | Adversarially audits `SPEC.md` across 7 MVP dimensions & patches approved fixes |
| **Phases 4 & 5** | `/api-curl-verifier` | Per Slice & Final | Executes real `curl` checks (≥1 negative case/route) + saves regression script |
| **Phases 4 & 6** | `/design-taste-frontend` | Per Slice / MLP | Contract-wired 5-state anti-slop UI slices & MLP polish |
| **Phases 4 & 6** | `/lucide-icons-only` | Per Slice / MLP | Enforces Lucide SVG icons and bans raw Unicode emojis in UI |
| **Phases 4–6** | `/git-workflow` | Per Slice | Conventional slice commits, local gates & release promotion |
| **Phase 5** | `/mvp-diff-cleanup` | **Fresh Session** | Audits full `git diff`, strips dead code/logs/shortcuts & re-verifies 4 gates |
| **Phases 5 & 6** | `/git-skills` | Milestone Push | Stack-aware `dev:push`, `merge:dev`, `feature:push` & changelog archival |
| **Phases 1–6** | `/sdd-mvp` | **Manager + Workers** | Master orchestrator chaining all skills with parallel fast-tier workers |

---

## Installation & Importing Skills (Windows & Linux/macOS)

Install all 10 skills globally into `~/.agents/skills/`:

**Linux / macOS (Bash / Zsh):**
```bash
git clone --depth 1 https://github.com/ItzMeDannyyy/Spec-Driven-Development-Workflow.git /tmp/sdd-skills && \
mkdir -p "$HOME/.agents/skills" && \
cp -r /tmp/sdd-skills/skills/* "$HOME/.agents/skills/" && \
rm -rf /tmp/sdd-skills
```

**Windows (PowerShell):**
```powershell
git clone --depth 1 https://github.com/ItzMeDannyyy/Spec-Driven-Development-Workflow.git "$env:TEMP\sdd-skills"
New-Item -ItemType Directory -Force -Path "$HOME\.agents\skills" | Out-Null
Copy-Item -Recurse -Force "$env:TEMP\sdd-skills\skills\*" "$HOME\.agents\skills\"
Remove-Item -Recurse -Force "$env:TEMP\sdd-skills"
```

* **Other target paths:** Swap the destination path to `~/.gemini/config/skills/` (Antigravity native global) or `.agents/skills/` inside a specific project repo.
* **Verify:** Open a **new chat session** and type `/` (or `/sdd-mvp summary`) to confirm all 10 commands are loaded.
* **Update later:** Re-run the install command above to pull and overwrite with the latest skills.

---

## Quick End-to-End Usage Flow

You can run the entire workflow from one command with **`/sdd-mvp <your project idea>`**, or invoke each phase skill individually:

1. **Phase 1 (Requirements):** `/requirements-analyst <describe your app idea>` -> review draft & save `REQUIREMENTS.md`
2. **Phase 2 (Blueprint):** `/product-spec-architect` -> review draft & save `SPEC.md` with architecture, schema, contracts & `Slice 0..n`
3. **Phase 3 (Edge-Case Filter — Fresh Chat):** `/spec-edge-case-verifier` -> review severity table & approve patches into `SPEC.md`
4. **Phase 4 (Vertical Slices):** Build `Slice 0 -> Slice n`, verifying each backend slice with `/api-curl-verifier`, UI slices with `/design-taste-frontend` + `/lucide-icons-only`, and committing each slice with `/git-workflow`
5. **Phase 5 (Final Verification & Cleanup):** Run `tsc` + prod `build` + lint + full `/api-curl-verifier` (saving `scripts/verify-api.mjs`) + live UI check -> **Fresh Chat** `/mvp-diff-cleanup` (strips dead code/logs/shortcuts + re-verifies all 4 gates) -> push **`DONE MVP`** via `/git-skills`
6. **Phase 6 (MLP & Feedback):** Polish into a Minimum Lovable Product, re-run `scripts/verify-api.mjs`, release, collect feedback, and iterate
