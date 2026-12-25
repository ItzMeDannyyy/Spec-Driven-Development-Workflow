# Example UI Slice Blueprint — Activity TODO & Alarm App (Slice 2 Parallel Lane)

> **Context:** Runs in parallel with Slice 3 Backend (`PATCH`/`DELETE /api/todos/:id`) right after Slice 2 Backend (`POST`/`GET /api/todos`) passes `/api-curl-verifier`.  
> **Disjoint File Ownership:** Touches `frontend/src/**` only — zero backend edits.

---

## 1. Visual Direction (Clean, Anti-Slop Utility Workspace)
- **Canvas & Surface:** Neutral off-white background (`#FAFAFA`), pure white cards (`#FFFFFF`) with crisp `1px solid #E4E4E7` borders, charcoal primary text (`#111111`), slate secondary text (`#52525B`), and a single high-contrast primary action accent (`#18181B` button / `#FFFFFF` label).
- **Layout:** Centered single-column workspace (`max-w-2xl`, `px-4 py-8`) with a clean top bar (app wordmark + user email + Sign Out button), inline create card, and scannable activity list.
- **Iconography (`/lucide-icons-only`):** `Plus`, `Bell`, `CheckCircle2`, `Circle`, `AlertCircle`, `Loader2`, `LogOut`, `Inbox` from `lucide-react`. Zero Unicode emojis.

---

## 2. Owned Frontend Files (Slice 2 Only)
```text
frontend/src/
├── api/client.ts                # fetch wrapper with credentials: "include" + typed ApiError parser
├── hooks/useTodos.ts            # fetch list, create todo, loading/error/isCreating states
├── components/
│   ├── TodoCreateForm.tsx       # Title (1..120) + collapsible optional notes (<=2000) + in-flight lock
│   └── TodoList.tsx             # Renders Loading skeletons, Empty state, Error retry, or Todo rows
└── pages/
    └── TodosPage.tsx            # Top bar + TodoCreateForm + TodoList
```

---

## 3. Exact 5-State Mapping (`SPEC.md` Section 1.2)
| UI State | Rendered Behavior in `TodoList.tsx` / `TodoCreateForm.tsx` |
| :--- | :--- |
| **Loading** | 3 clean pulsing placeholder rows matching card height (`h-16`) while `GET /api/todos` resolves. |
| **Empty** | Centered `<Inbox size={20} />` + *"No activities yet"* + *"Add your first activity above to get started."* |
| **Success** | Crisp activity cards displaying title, optional truncated notes, relative timestamp, and alarm badge (wired in Slice 4). |
| **Validation Error** | Submitting blank title or >120 chars shows inline `<AlertCircle size={14} />` error message directly below the title input without clearing the user's text. |
| **Server / Network Error** | Top dismissible error banner with `<AlertCircle size={16} />`, friendly message, and **Retry** button that re-invokes `refetch()`. |

---

## 4. In-Flight Submit Guard (`EC-04`)
```tsx
<button
  type="submit"
  disabled={isCreating}
  className="inline-flex items-center gap-1.5 rounded-md bg-zinc-900 px-3.5 py-2 text-sm font-medium text-white disabled:opacity-50"
>
  {isCreating ? <Loader2 size={15} className="animate-spin" /> : <Plus size={15} />}
  <span>{isCreating ? "Adding..." : "Add Activity"}</span>
</button>
```

---

## 5. Slice 2 Live Verification Evidence
1. Signed in as User A -> empty state rendered cleanly.
2. Submitted blank title -> inline validation message appeared (`400 VALIDATION_ERROR`), no network spam.
3. Added `"Buy milk"` with notes `"2% carton"` -> button disabled during request -> row appeared immediately.
4. Refreshed browser (`F5`) -> `"Buy milk"` persisted cleanly from `GET /api/todos`.
5. Checked mobile viewport (`390px`) -> zero horizontal overflow, zero console errors, `tsc` + `OXlint` green.
