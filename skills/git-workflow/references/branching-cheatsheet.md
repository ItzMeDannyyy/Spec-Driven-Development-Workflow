# Git Branching, Slice Rollback & Promotion Cheatsheet

Cross-platform quick reference for Windows (PowerShell) and Linux/macOS (Bash).

---

## 1. Branch Lifecycle

### Sync `development` & Create Feature/Slice Branch
```bash
git checkout development
git pull origin development
git checkout -b feature/<slice-or-feature-name>
```

### Inspect State Before Committing
```bash
git branch --show-current
git status
git diff --stat
```

### Merge & Delete Local Feature Branch
```bash
git checkout development
git merge feature/<slice-or-feature-name>
git branch -d feature/<slice-or-feature-name>
```

---

## 2. Commit Using Markdown Notes

```bash
git add .
git commit -F docs/commit-messages/commit-message.md
git push origin development
```

---

## 3. Safe Slice Rollback (When 2–3 Retry Cap Is Reached)

### Inspect Uncommitted Changes Before Discarding
```bash
git status
git diff --stat
```

### Revert Working Tree Back to Last Clean Slice Commit
*(Always confirm with the developer before discarding uncommitted work.)*
```bash
git checkout -- .
git clean -fd
```

---

## 4. Post-Push Archival Rollover

### Linux / macOS (Bash)
```bash
today=$(date +%Y-%m-%d)
existing=$(ls docs/commit-messages/commit-message\(pushed-"$today"*\).md 2>/dev/null | wc -l | tr -d ' ')
batch=$((existing + 1))
mv docs/commit-messages/commit-message.md "docs/commit-messages/commit-message(pushed-${today}-batch${batch}).md"
: > docs/commit-messages/commit-message.md
```

### Windows (PowerShell)
```powershell
$today = Get-Date -Format "yyyy-MM-dd"
$existing = (Get-ChildItem -Path "docs/commit-messages/commit-message(pushed-$today*).md" -ErrorAction SilentlyContinue | Measure-Object).Count
$batch = $existing + 1
Rename-Item -Path "docs/commit-messages/commit-message.md" -NewName "commit-message(pushed-$today-batch$batch).md"
New-Item -Path "docs/commit-messages/commit-message.md" -ItemType File -Force | Out-Null
```

---

## 5. Release Promotion (`development` -> `main` -> `production`)

### Promote `development` to `main` (Staging)
```bash
git checkout main
git pull origin main
git merge development
git push origin main
```

### Promote `main` to `production` (Live Release + Tag)
```bash
git checkout production
git pull origin production
git merge main
git push origin production
git tag -a v1.0.0 -m "Release v1.0.0"
git push origin v1.0.0
```
