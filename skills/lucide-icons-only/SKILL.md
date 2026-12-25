---
name: lucide-icons-only
description: >-
  Enforces the strict use of Lucide vector SVG icons (https://lucide.dev)
  instead of raw Unicode emojis whenever creating or modifying any UI, web
  page, component, or mobile screen across React Web (lucide-react), React
  Native / Expo (lucide-react-native), Vue, or Svelte. Activate during Phase 4
  UI slices and Phase 6 MLP polish.
---

# Lucide Icons Only (Phases 4 & 6)

When creating or modifying any UI screen, component, button, badge, empty state, toast, or navigation item, **never use raw Unicode emojis** (checkmarks, bells, warning triangles, trash cans, clocks, rockets, etc.) in UI markup or user-facing strings.

Always render clean, consistent vector SVG icons from **[Lucide (`lucide.dev`)](https://lucide.dev)**.

## When to Activate
- Any Phase 4 UI slice alongside `/design-taste-frontend`.
- Any Phase 6 MLP polish or frontend refactor.
- Whenever auditing UI files to strip raw Unicode emojis and standardize iconography.

## Reference Files
- **Common Concept -> Lucide Component Map:** [resources/ICON_MAPPING.md](./resources/ICON_MAPPING.md)

---

## Summary Mode (`/lucide-icons-only summary`)
If the user invokes `/lucide-icons-only summary` (or asks for a summary/help of this skill), **do NOT modify any UI files or install packages**. Reply concisely with this overview:
- **Command:** `/lucide-icons-only`
- **Phase & Session Rule:** Phase 4 (UI Slices) & Phase 6 (MLP Polish) — Paired with `/design-taste-frontend`
- **Purpose:** Enforces consistent vector SVG icons from Lucide (`lucide-react`, `lucide-react-native`, `lucide-vue-next`, `lucide-svelte`) and bans raw Unicode emojis in all UI markup, badges, buttons, and notifications.
- **Inputs -> Outputs:** Frontend UI files -> Clean Lucide-only components with consistent sizing, alignment, and `aria-hidden` / `aria-label` accessibility
- **Key Gates:** Zero raw Unicode emojis allowed; verified via cross-platform Node emoji scan before committing.
- **Example Usage:** `/lucide-icons-only Audit frontend/src and replace any raw emojis with lucide-react icons.`
- **Next Skill in Flow:** `/git-workflow` (slice commit)

---

## Procedure

### 1. Ensure the Correct Lucide Package Is Installed
Check `package.json` first and install only the package matching the project's locked `SPEC.md` stack:

- **React / Vite / Next.js:**
  ```bash
  npm install lucide-react
  ```
- **React Native / Expo:**
  ```bash
  npx expo install lucide-react-native react-native-svg
  ```
- **Vue 3:**
  ```bash
  npm install lucide-vue-next
  ```
- **Svelte:**
  ```bash
  npm install lucide-svelte
  ```

### 2. Apply Consistent Sizing, Alignment & Accessibility
Keep iconography cohesive across every slice:
- **Inline buttons, inputs & badges:** `size={15}` or `size={16}`, `strokeWidth={2}`
- **Navigation, list headers & alerts:** `size={18}` or `size={20}`, `strokeWidth={1.75}`
- **Empty states:** `size={24}` to `size={28}`, `strokeWidth={1.5}`
- **Alignment:** Pair icons with text using `inline-flex items-center gap-1.5` (Web) or `flexDirection: 'row', alignItems: 'center', gap: 6` (React Native).
- **Accessibility:**
  - Add `aria-hidden="true"` to decorative icons paired with visible text.
  - Add an explicit `aria-label="..."` on the `<button>` whenever rendering an icon-only button.

#### React Web Example (`lucide-react`)
```tsx
import { Bell, CheckCircle2, Plus, Trash2, AlertCircle, Loader2 } from "lucide-react";

<button
  type="button"
  className="inline-flex items-center gap-1.5 rounded-md bg-zinc-900 px-3 py-2 text-sm font-medium text-white"
>
  <Plus size={16} strokeWidth={2} aria-hidden="true" />
  <span>Add Activity</span>
</button>

<button type="button" aria-label="Delete activity" className="p-1.5 text-zinc-500 hover:text-zinc-900">
  <Trash2 size={16} strokeWidth={2} aria-hidden="true" />
</button>
```

#### React Native / Expo Example (`lucide-react-native`)
```tsx
import { Bell, CheckCircle2 } from "lucide-react-native";

<View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
  <Bell size={18} strokeWidth={1.75} color="#18181B" />
  <Text>Upcoming Alarm</Text>
</View>
```

### 3. Pre-Commit Emoji Audit (Cross-Platform)
Before marking any UI slice complete, scan modified frontend files for stray Unicode emoji characters (works identically on Windows PowerShell, Linux, and macOS):

```bash
node -e '
const fs = require("fs"), path = require("path");
const re = /\p{Extended_Pictographic}/u;
function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory() && !["node_modules","dist",".next",".git"].includes(e.name)) walk(p);
    else if (/\.(tsx|jsx|vue|svelte|html)$/.test(e.name)) {
      fs.readFileSync(p, "utf8").split("\n").forEach((line, i) => {
        if (re.test(line)) console.log(`${p}:${i + 1}: ${line.trim()}`);
      });
    }
  }
}
walk("frontend/src");
'
```

Replace every reported hit with its matching Lucide component from [resources/ICON_MAPPING.md](./resources/ICON_MAPPING.md).

### 4. Self-Verification Checklist
- [ ] Appropriate Lucide package is installed in `package.json`.
- [ ] Zero raw Unicode emojis remain in any modified UI file.
- [ ] Decorative icons include `aria-hidden="true"` and icon-only buttons include `aria-label`.
- [ ] Icon sizes and stroke weights stay consistent across the slice.
