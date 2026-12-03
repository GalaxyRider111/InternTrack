# AI Log — Stage 9: Own Backend (Node.js and Express)

## Tools used

| Tool | Used for |
| :--- | :--- |
| Antigravity | Implementing Stage 9 in InternTrack: initializing `backend/` with Express 5 and `cors`, writing `validation.js`, `routes/internships.js`, `app.js`, `server.js`, `.env.example`, and `.gitignore`, updating `frontend/src/api.js` to read `body.error`, removing `json-server` and `db.json` from `frontend/`, testing all endpoints and CORS, updating `README.md`, and drafting this log |

---

## Relevant conversations

### Antigravity — Building the Express 5 REST API

**Prompt 1:**
> Integrate all steps from the Stage 9 guide into InternTrack without making unrelated edits to the existing frontend.

**Response summary:**
A new `backend/` project was created at the repository root with `"type": "module"`, Express 5 (`express`), and `cors`. The server is split into `src/app.js` (middleware, routes, 404 handler, 4-parameter centralized error handler) and `src/server.js` (binds `PORT`, defaulting to `3001`), with `backend/.env.example` documenting `PORT` and `CORS_ORIGIN`, and `backend/.gitignore` ignoring `node_modules` and `.env`.

---

**Prompt 2:**
> How is server-side validation adapted to InternTrack's data model and `tw.json`?

**Response summary:**
`backend/src/validation.js` defines `DEMANDS` (`["low", "medium", "high"]`) and `WORK_MODES` (`["remote", "hybrid", "on-site"]`), matching `frontend/src/constants.js` exactly. `validateInternship(body, { partial })` whitelists only known fields (`title`, `demand`, `applied`, `company`, `workMode`, `cvMatch`, `deadline`), rejecting empty/overlong titles, invalid enums, non-boolean `applied`, and `cvMatch` values outside integers `0..100`, while ignoring unknown fields like `id` or `user_id`. `parseId` accepts only positive integers.

---

**Prompt 3:**
> How are the routes connected to the frontend and how is `json-server` removed?

**Response summary:**
`backend/src/routes/internships.js` implements all five REST routes under `/internships` (`GET /`, `GET /:id`, `POST /`, `PATCH /:id`, `DELETE /:id`) with status codes `200`, `201`, `204`, `400`, and `404`, returning errors consistently as `{ error: "..." }`. In `frontend/src/api.js`, `request()` was updated to read `body.error` when `!res.ok` (with `.catch(() => ({}))` fallback). Finally, `frontend/db.json`, the `"api"` script, and the `"json-server"` dependency were removed from `frontend/`, and `npm install` synced `frontend/package-lock.json`.

---

## Tests performed

- Tested `backend/src/app.js` on port `3001`:
  - `GET /health` → `200` (`{"status":"ok"}`) with `Access-Control-Allow-Origin: http://localhost:5173`.
  - `GET /internships` → `200` with the 3 initial items.
  - `POST /internships` with the `tw.json` sample fields (plus extra ignored fields) → `201`, server-assigned `id: 4`, non-whitelisted fields ignored.
  - `GET /internships/4` → `200`; `PATCH /internships/4` (`{ applied: true }`) → `200`; `DELETE /internships/4` → `204` (empty body); `GET /internships/4` → `404` (`{"error":"Internship not found"}`).
  - `POST /internships` with `{}`, `{ title: "" }`, invalid `demand`, invalid `cvMatch`, and malformed JSON → `400` with `{ error: "..." }`.
  - `GET /internships/abc` → `400` (`{"error":"Invalid id"}`); `GET /internships/999` → `404`; `GET /unknown` → `404` (`{"error":"Route not found"}`).
- `npm --prefix frontend run build` and `npm --prefix frontend run lint` pass with 0 warnings and 0 errors after removing `json-server`.

---

## What I learned in Stage 9

- How to structure a Node.js + Express 5 REST API with `Router`, separating `app.js` from `server.js`.
- Why middleware order matters (`cors`, `express.json()`, routes, 404 handler, 4-parameter error handler).
- Why server-side validation and field whitelisting are mandatory even when the frontend validates forms.
- How CORS protects browser requests across origins (different ports) and how `CORS_ORIGIN` configures the allowed origin on the server.
- How returning consistent `{ error: "..." }` JSON payloads lets the frontend show clear server error messages.
