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

Clone directly from this repository and import all 10 skills into your global or project skills folder.

### Option 1: Global Install to `~/.agents/skills/` *(Recommended — Cross-Agent)*

Installs all skills globally for your user account so every project on your machine can invoke them.

#### Linux / macOS (Bash / Zsh)

**Quick One-Time Import (`clone` -> `mv` -> cleanup):**
```bash
git clone https://github.com/ItzMeDannyyy/Spec-Driven-Development-Workflow.git /tmp/sdd-skills && \
mkdir -p "$HOME/.agents/skills" && \
mv /tmp/sdd-skills/skills/* "$HOME/.agents/skills/" && \
rm -rf /tmp/sdd-skills
```

**Update-Friendly Import (`clone` once, `cp` to install/sync):**
```bash
git clone https://github.com/ItzMeDannyyy/Spec-Driven-Development-Workflow.git "$HOME/Spec-Driven-Development-Workflow"
mkdir -p "$HOME/.agents/skills"
cp -r "$HOME/Spec-Driven-Development-Workflow/skills/"* "$HOME/.agents/skills/"
```

#### Windows (PowerShell)

**Quick One-Time Import (`clone` -> `Move-Item` -> cleanup):**
```powershell
git clone https://github.com/ItzMeDannyyy/Spec-Driven-Development-Workflow.git "$env:TEMP\sdd-skills"
New-Item -ItemType Directory -Force -Path "$HOME\.agents\skills" | Out-Null
Get-ChildItem "$env:TEMP\sdd-skills\skills" -Directory | ForEach-Object {
    $dest = Join-Path "$HOME\.agents\skills" $_.Name
    if (Test-Path $dest) { Remove-Item -Recurse -Force $dest }
    Move-Item $_.FullName $dest
}
Remove-Item -Recurse -Force "$env:TEMP\sdd-skills"
```

**Update-Friendly Import (`clone` once, `Copy-Item` to install/sync):**
```powershell
git clone https://github.com/ItzMeDannyyy/Spec-Driven-Development-Workflow.git "$HOME\Spec-Driven-Development-Workflow"
New-Item -ItemType Directory -Force -Path "$HOME\.agents\skills" | Out-Null
Copy-Item -Recurse -Force "$HOME\Spec-Driven-Development-Workflow\skills\*" "$HOME\.agents\skills\"
```

#### Windows (Command Prompt / CMD)

```cmd
git clone https://github.com/ItzMeDannyyy/Spec-Driven-Development-Workflow.git "%TEMP%\sdd-skills"
if not exist "%USERPROFILE%\.agents\skills" mkdir "%USERPROFILE%\.agents\skills"
xcopy /E /I /Y "%TEMP%\sdd-skills\skills\*" "%USERPROFILE%\.agents\skills\"
rmdir /S /Q "%TEMP%\sdd-skills"
```

---

### Option 2: Global Install to Antigravity Native Config (`~/.gemini/config/skills/`)

If you prefer Antigravity's native global discovery directory instead of `~/.agents/skills/`:

**Linux / macOS:**
```bash
git clone https://github.com/ItzMeDannyyy/Spec-Driven-Development-Workflow.git /tmp/sdd-skills && \
mkdir -p "$HOME/.gemini/config/skills" && \
cp -r /tmp/sdd-skills/skills/* "$HOME/.gemini/config/skills/" && \
rm -rf /tmp/sdd-skills
```

**Windows (PowerShell):**
```powershell
git clone https://github.com/ItzMeDannyyy/Spec-Driven-Development-Workflow.git "$env:TEMP\sdd-skills"
New-Item -ItemType Directory -Force -Path "$HOME\.gemini\config\skills" | Out-Null
Copy-Item -Recurse -Force "$env:TEMP\sdd-skills\skills\*" "$HOME\.gemini\config\skills\"
Remove-Item -Recurse -Force "$env:TEMP\sdd-skills"
```

---

### Option 3: Project-Specific Import (`<your-project>/.agents/skills/`)

Use this when you want to bundle the SDD skills inside a specific repository so teammates inherit them automatically (workspace skills take priority over global skills).

**Linux / macOS** *(run from your target project root)*:
```bash
git clone --depth 1 https://github.com/ItzMeDannyyy/Spec-Driven-Development-Workflow.git /tmp/sdd-skills && \
mkdir -p .agents/skills && \
cp -r /tmp/sdd-skills/skills/* .agents/skills/ && \
rm -rf /tmp/sdd-skills
```

**Windows (PowerShell)** *(run from your target project root)*:
```powershell
git clone --depth 1 https://github.com/ItzMeDannyyy/Spec-Driven-Development-Workflow.git "$env:TEMP\sdd-skills"
New-Item -ItemType Directory -Force -Path ".agents\skills" | Out-Null
Copy-Item -Recurse -Force "$env:TEMP\sdd-skills\skills\*" ".agents\skills\"
Remove-Item -Recurse -Force "$env:TEMP\sdd-skills"
```

---

## Verifying the Import

After copying or moving the skills, verify the folder contents and **open a new chat session** so the agent loads the newly installed skills:

**Linux / macOS:**
```bash
ls -1 "$HOME/.agents/skills"
```

**Windows (PowerShell):**
```powershell
Get-ChildItem "$HOME\.agents\skills" -Directory | Select-Object Name
```

Type `/` in a new chat session to confirm the slash commands (`/requirements-analyst`, `/product-spec-architect`, `/spec-edge-case-verifier`, `/api-curl-verifier`) are available.

---

## Updating Installed Skills Later

If you used the **Update-Friendly** clone method (`$HOME/Spec-Driven-Development-Workflow`):

**Linux / macOS:**
```bash
git -C "$HOME/Spec-Driven-Development-Workflow" pull && cp -r "$HOME/Spec-Driven-Development-Workflow/skills/"* "$HOME/.agents/skills/"
```

**Windows (PowerShell):**
```powershell
git -C "$HOME\Spec-Driven-Development-Workflow" pull
Copy-Item -Recurse -Force "$HOME\Spec-Driven-Development-Workflow\skills\*" "$HOME\.agents\skills\"
```

---

## Quick End-to-End Usage Flow

You can run the entire workflow from one command with **`/sdd-mvp <your project idea>`**, or invoke each phase skill individually:

1. **Phase 1 (Requirements):** `/requirements-analyst <describe your app idea>` -> review draft & save `REQUIREMENTS.md`
2. **Phase 2 (Blueprint):** `/product-spec-architect` -> review draft & save `SPEC.md` with architecture, schema, contracts & `Slice 0..n`
3. **Phase 3 (Edge-Case Filter — Fresh Chat):** `/spec-edge-case-verifier` -> review severity table & approve patches into `SPEC.md`
4. **Phase 4 (Vertical Slices):** Build `Slice 0 -> Slice n`, verifying each backend slice with `/api-curl-verifier`, UI slices with `/design-taste-frontend` + `/lucide-icons-only`, and committing each slice with `/git-workflow`
5. **Phase 5 (Final Verification & Cleanup):** Run `tsc` + prod `build` + lint + full `/api-curl-verifier` (saving `scripts/verify-api.mjs`) + live UI check -> **Fresh Chat** `/mvp-diff-cleanup` (strips dead code/logs/shortcuts + re-verifies all 4 gates) -> push **`DONE MVP`** via `/git-skills`
6. **Phase 6 (MLP & Feedback):** Polish into a Minimum Lovable Product, re-run `scripts/verify-api.mjs`, release, collect feedback, and iterate
