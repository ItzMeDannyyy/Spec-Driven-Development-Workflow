# Per-Slice UI Verification Checklist

Run this checklist at the end of every Phase 4 UI slice and Phase 6 MLP update before committing.

## 1. Contract & Persistence
- [ ] Connected to real verified endpoints from `SPEC.md` (zero leftover mock arrays).
- [ ] Cookie/auth requests include `credentials: "include"` (if cookie auth is used).
- [ ] Created/updated/deleted records persist accurately after a full browser page refresh.

## 2. All 5 Mandatory UI States
- [ ] **Loading:** Clean skeleton or spinner shown during initial fetch (no jarring layout shift).
- [ ] **Empty:** Clear empty message + primary CTA shown when list/view has zero records.
- [ ] **Success:** Scannable layout with clean typographic hierarchy and alignment.
- [ ] **Validation Error:** Invalid submit displays inline field feedback from `error.details` without wiping user input.
- [ ] **Server / Network Error:** Offline or `500` failure shows a clean error banner with a working Retry control.

## 3. Interaction & Visual Craft
- [ ] Submit, Save, and Delete controls disable while their mutation is in flight (`isPending` anti-double-submit guard).
- [ ] Zero raw Unicode emojis in JSX/TSX markup — all icons imported from `lucide-react` / `lucide-react-native`.
- [ ] Semantic HTML controls (`<button>`, `<label>`, `<form>`) with visible keyboard focus rings.
- [ ] Clean layout at desktop (`1440px`) and mobile (`390px`) with zero horizontal overflow.

## 4. Static & Runtime Cleanliness
- [ ] Zero browser console errors or unhandled promise rejections during live click-through.
- [ ] Frontend `lint`, `tsc --noEmit`, and production `build` pass with zero suppressions (`any`, `@ts-ignore`, `eslint-disable`).
