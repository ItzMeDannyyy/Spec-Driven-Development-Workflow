## API Verification Evidence Table

> **Mode:** `<Phase 4 Slice N | Phase 5 Full MVP | Post-Cleanup Re-Verify>`  
> **Target Base URL:** `<http://localhost:3001>`  
> **Execution Method:** Real `curl.exe` / `curl` HTTP execution

| # | Route | Case | Request Payload / Auth | Expected | Actual Status & Response | Result |
| :---: | :--- | :--- | :--- | :--- | :--- | :---: |
| 1 | `GET /api/health` | Happy | *(public)* | `200` `{"ok":true}` | `200` `{"ok":true}` | PASS |
| 2 | `POST /api/<res>` | Happy | `{"title":"Sample"}` (User A) | `201` created item with `id` | `201` `{"id":"...","title":"Sample"}` | PASS |
| 3 | `POST /api/<res>` | Negative (`400`) | `{"title":""}` (User A) | `400` `VALIDATION_ERROR` | `400` `{"error":{"code":"VALIDATION_ERROR",...}}` | PASS |
| 4 | `GET /api/<res>` | Negative (`401`) | *(unauthenticated)* | `401` `UNAUTHORIZED` | `401` `{"error":{"code":"UNAUTHORIZED",...}}` | PASS |

**Summary:** `<X>/<X>` checks passed (`0` failures).  
**Regression Script:** `<scripts/verify-api.mjs — exit code 0>` *(Phase 5 / Post-Cleanup)*

---

### Failures & Root-Cause Summary *(Include Only If Any Row Failed)*
- **Case `#<n>` (`<METHOD> <PATH>`):** Expected `<status/shape>`, received `<actual>`. Root cause: `<file & line/reason>`.
