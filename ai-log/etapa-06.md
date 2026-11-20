# AI Log — Stage 6: Data from a Mock API (useEffect)

## Tools used

| Tool | Used for |
| :--- | :--- |
| Antigravity (Claude) | Applying the Stage 6 guide to InternTrack: installing json-server 0.17.4, creating `db.json`, the `api` script, `src/api.js` and `.env.example`, loading the list in `App.jsx` with `useEffect` and the loading / error states, the CSS for those states, the README section and checklist, and drafting this log |

---

## Relevant conversations

### Antigravity (Claude) — Moving the data to json-server

**Prompt 1:**
> Apply all the steps from the Stage 6 guide to my project, keeping the essential parts and adapting the rest to InternTrack.

**Response summary:**
The data was moved out of `App.jsx` into `frontend/db.json`, under the key `internships`, so json-server 0.17.4 generates the route `/internships` (the version is pinned because 1.x generates random text ids). The three README items were kept and three more were added (Endava, Continental, UiPath), with varied `applied`, `demand` and `workMode` values, so the list has six items. The `api` script (`json-server --watch db.json --port 3001`) runs the API in a second terminal, next to `npm run dev`.

---

**Prompt 2:**
> Where should `fetch` live, and how is the server address configured?

**Response summary:**
All HTTP requests live in `frontend/src/api.js`, which exports `API_URL` and `fetchInternships()`. The address is read from `import.meta.env.VITE_API_URL`, with `??` falling back to `http://localhost:3001`; `frontend/.env.example` documents the variable. `fetch` only rejects when the server cannot be reached, not on 404 / 500, so `res.ok` is checked and an `Error("Server error: <status>")` is thrown otherwise.

---

**Prompt 3:**
> How are the loading, success and error states handled in `App.jsx`?

**Response summary:**
The initial state became an empty list (`useState([])`), plus `loading` (starts `true`) and `error` (starts `null`). A `useEffect` with an empty dependency array runs once after the first render and calls an inner `async function load()` (the effect callback itself cannot be async). `try` stores the data, `catch` stores the error message, `finally` turns loading off. The `ignore` flag set in the cleanup function prevents state updates after unmount; in development StrictMode mounts twice, so two requests appear in the Network tab, which is expected. The panel shows "Loading opportunities...", or an error message that says what to do ("Is `npm run api` running?"), or the list. The `.info` / `.error` styles follow the neo-brutalist look, with `--error-bg` / `--error-border` defined for the light theme and both dark-theme blocks.

---

## Tests performed

- `npm run api`: http://localhost:3001/internships returns the six items from `db.json` as JSON.
- With the API running, the app shows all six cards and the header counters reflect the server data.
- With the API stopped, the page shows the error message instead of an empty page.
- With `--delay 4000`, the "Loading opportunities..." message is visible before the list appears.
- `fetch` appears only in `src/api.js`; `npm run build` and `npm run lint` pass with no errors.
- Toggling and deleting still work, but are lost on refresh (expected in Stage 6, fixed in Stage 7).

---

## What I learned in Stage 6

- How a REST API exposes data through routes, and how json-server builds one from a single `db.json`.
- How to make HTTP requests with `fetch`, `async` / `await`, and why `res.ok` must be checked.
- How to load data when a component mounts with `useEffect` and an empty dependency array, and how to clean up the effect with an `ignore` flag.
- Why every load has three states (loading, success, error) and each must show something on screen.
- How to read the server address from an environment variable (`import.meta.env.VITE_API_URL`).

