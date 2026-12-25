## API Verification Evidence Table — Activity TODO & Alarm App

> **Mode:** Phase 5 — Full MVP Verification  
> **Target Base URL:** `http://localhost:3001`  
> **Execution Method:** Real `curl.exe` HTTP execution (separate `cookies-a.txt` / `cookies-b.txt` jars for User A & User B IDOR verification; temporary test accounts cleaned up post-run)

| # | Route | Case | Request Payload / Auth | Expected | Actual Status & Response | Result |
| :---: | :--- | :--- | :--- | :--- | :--- | :---: |
| 1 | `GET /api/health` | Happy | *(public)* | `200` `{"ok":true}` | `200` `{"ok":true}` | PASS |
| 2 | `GET /api/unknown-route` | Negative (`404`) | *(public)* | `404` error envelope | `404` `{"error":{"code":"NOT_FOUND","message":"Route not found"}}` | PASS |
| 3 | `POST /api/auth/register` | Happy | `{"email":"a@test.local","password":"Password123!"}` | `201` user (no `password_hash`) + cookie | `201` `{"user":{"id":"u-a1","email":"a@test.local"}}` | PASS |
| 4 | `POST /api/auth/register` | Negative (`409`) | Duplicate `a@test.local` | `409` `EMAIL_EXISTS` | `409` `{"error":{"code":"EMAIL_EXISTS",...}}` | PASS |
| 5 | `POST /api/auth/login` | Negative (`401`) | `{"email":"a@test.local","password":"wrong"}` | `401` `INVALID_CREDENTIALS` | `401` `{"error":{"code":"INVALID_CREDENTIALS",...}}` | PASS |
| 6 | `GET /api/auth/me` | Negative (`401`) | *(no cookie)* | `401` `UNAUTHORIZED` | `401` `{"error":{"code":"UNAUTHORIZED",...}}` | PASS |
| 7 | `GET /api/auth/me` | Happy | Cookie A | `200` User A profile | `200` `{"user":{"id":"u-a1","email":"a@test.local"}}` | PASS |
| 8 | `POST /api/todos` | Happy | `{"title":"Buy milk","notes":"2%"}` (Cookie A) | `201` created todo with `id` | `201` `{"todo":{"id":"t-101","title":"Buy milk",...}}` | PASS |
| 9 | `POST /api/todos` | Negative (`400`) | `{"title":"   "}` (Cookie A) | `400` `VALIDATION_ERROR` | `400` `{"error":{"code":"VALIDATION_ERROR",...}}` | PASS |
| 10 | `GET /api/todos` | Negative (`401`) | *(no cookie)* | `401` `UNAUTHORIZED` | `401` `{"error":{"code":"UNAUTHORIZED",...}}` | PASS |
| 11 | `GET /api/todos` | Happy | Cookie A | `200` list containing `t-101` | `200` `{"todos":[{"id":"t-101","title":"Buy milk",...}]}` | PASS |
| 12 | `PATCH /api/todos/not-a-uuid` | Negative (`400`) | `{"title":"Edit"}` (Cookie A) | `400` invalid UUID (not `500`) | `400` `{"error":{"code":"VALIDATION_ERROR",...}}` | PASS |
| 13 | `PATCH /api/todos/t-101` | Negative IDOR (`404`) | `{"title":"Hacked"}` (Cookie B — second user) | `404` owner isolation enforced | `404` `{"error":{"code":"NOT_FOUND",...}}` | PASS |
| 14 | `PATCH /api/todos/t-101` | Happy | `{"is_completed":true}` (Cookie A) | `200` `is_completed:true, alarm_dismissed:true` | `200` `{"todo":{"id":"t-101","is_completed":true,"alarm_dismissed":true}}` | PASS |
| 15 | `PATCH /api/todos/t-101/alarm` | Negative (`400`) | `{"alarm_at":"2020-01-01T00:00:00Z"}` (Cookie A) | `400` past alarm rejected (`BC-01`) | `400` `{"error":{"code":"VALIDATION_ERROR",...}}` | PASS |
| 16 | `PATCH /api/todos/t-101/alarm` | Happy | `{"alarm_at":"2027-01-01T09:00:00Z"}` (Cookie A) | `200` future UTC saved, `alarm_dismissed:false` | `200` `{"todo":{"id":"t-101","alarm_at":"2027-01-01T09:00:00.000Z","alarm_dismissed":false}}` | PASS |
| 17 | `PATCH /api/todos/t-101/alarm` | Happy (Dismiss) | `{"alarm_dismissed":true}` (Cookie A — `EC-02`) | `200` dismisses without re-requiring future date | `200` `{"todo":{"id":"t-101","alarm_dismissed":true}}` | PASS |
| 18 | `DELETE /api/todos/t-101` | Negative IDOR (`404`) | Cookie B (second user) | `404` cannot delete User A's record | `404` `{"error":{"code":"NOT_FOUND",...}}` | PASS |
| 19 | `DELETE /api/todos/t-101` | Happy | Cookie A | `200` `{"deleted":true,"id":"t-101"}` | `200` `{"deleted":true,"id":"t-101"}` | PASS |
| 20 | `POST /api/auth/logout` | Negative (`401`) | *(no cookie — `EC-05`)* | `401` `UNAUTHORIZED` | `401` `{"error":{"code":"UNAUTHORIZED",...}}` | PASS |
| 21 | `POST /api/auth/logout` | Happy | Cookie A | `200` `{ "ok": true }` (clears cookie) | `200` `{"ok":true}` | PASS |

**Summary:** `21/21` checks passed (`0` failures).  
**Regression Script Saved & Executed:** `scripts/verify-api.mjs` — exited with code `0`.
