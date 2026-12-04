# InternTrack

InternTrack is a personal internship and entry-level job tracker designed for university students.
It helps students organize job opportunities, evaluate CV match percentages, and track their application status across different industries.

## Data model

| Field | Type | Notes |
| :--- | :--- | :--- |
| title | text | required, max 100 chars (e.g., Junior Frontend Intern at Google) |
| applied | boolean | toggled from the list, default false (marks if the student already applied / closed the offer) |
| demand | fixed values | `low`, `medium`, `high` (how sought-after this job type is) |
| category | relation | `IT`, `Legal`, `CNC & Engineering` (from week 10) |
| user | relation | the owner of the item / the logged-in student (from week 11) |
| company | text | extra field: the company offering the internship |
| workMode | fixed values | extra field: `remote`, `hybrid`, `on-site` |
| cvMatch | number | extra field: compatibility percentage with the student's CV (0-100) |
| deadline | text | extra field: time remaining to apply (e.g., 3 days left) |

Sample data used across all stages:
1. Junior Frontend Developer (Bitdefender), active, high
2. CNC Machine Operator Intern (Bosch), done, medium
3. Legal Assistant Intern (CMS Law), active, low

## How to run

The app uses MariaDB in Docker Compose, an Express backend, and a Vite + React frontend:

```bash
# 1. Start MariaDB (root folder)
cp .env.example .env
docker compose up -d

# 2. Start the Express backend (terminal 1, port 3001)
cd backend
cp .env.example .env
npm install
npm run dev

# 3. Start the React frontend (terminal 2, port 5173)
cd frontend
npm install
npm run dev
```

Then open the address printed in the terminal (http://localhost:5173).
Make sure `DB_USER`, `DB_PASSWORD`, `DB_NAME`, and `DB_PORT` match between root `.env` and `backend/.env`.
To reset the database back to the seed data in `database/schema.sql`, run `docker compose down -v && docker compose up -d`.

## AI usage

| Tool | Used for |
| :--- | :--- |
| Gemini | Brainstorming project theme, defining data model, generating initial README structure, and suggesting HTML/CSS patterns |
| Antigravity (Claude / Gemini) | Implementing Stage 1 (mockup), Stage 2 data logic (internships.js), Stage 3 (Vite + React project in frontend/), Stage 4 (components rendered from data), Stage 5 (local state, event handlers, theme switcher), Stage 6 (json-server API, `api.js`, loading / error states in `useEffect`), Stage 7 (controlled form with validation, POST / PATCH / DELETE through a shared `request`, `tw.json`, `data-testid`), Stage 8 (React Router multi-page navigation, `Layout`, `InternshipDetailPage`, `AboutPage`, `NotFoundPage`, CSS Modules, `constants.js`), Stage 9 (Express 5 backend in `backend/`, REST routes, server-side validation, CORS, removing `json-server`, updating `api.js` and documentation), and Stage 10 (MariaDB in Docker Compose, `database/schema.sql`, `mysql2` connection pool, parameterized SQL with `LEFT JOIN`, `/categories`, reusable `InternshipForm` for editing on the detail page, `AboutPage`, `README.md`, and Stage 10 log) |

Details per stage: see the `ai-log/` folder.

## Stage 2: data logic

Plain JavaScript, no DOM. `mockup/internships.js` holds the array and the functions that read and change it. Results are printed in the browser console (F12).

## Stage 3: Vite and React project

The app now lives in `frontend/`, built with Vite. The data from stage 2
moved into the main component; the list is still printed raw.

## Stage 4: components

The list is rendered from the data, through two components:
- `InternshipList` receives the whole array and renders one card per item
- `InternshipCard` receives a single item through props and displays it

## Stage 5: local state and events

The list lives in React state. Checking and deleting work from the page,
and the counters in the header follow automatically. A button in the
header switches between light and dark mode. Changes are lost on refresh,
which is what stage 6 and stage 10 fix.

## Stage 6: data from a mock API

The list is served by json-server from `frontend/db.json` (resource `internships`,
route `/internships`). The app fetches it on load and shows a loading state and an
error state. All HTTP requests live in `frontend/src/api.js`.

    npm run api   # terminal 1, http://localhost:3001
    npm run dev   # terminal 2, http://localhost:5173

Toggling and deleting are still local and are lost on refresh; they are saved
on the server in stage 7.

## Stage 7: form and validation

Opportunities can be added from the page. The form (`InternshipForm`) is
controlled and validated (required title, max 100 characters, CV match a whole
number between 0 and 100), and every change (add, toggle, delete) goes to the
API before it shows up in the list, so all changes survive a refresh.
`tw.json` and the `data-testid` attributes prepare the app for automatic checking.

## Stage 8: routing and detail page

Four routes behind React Router (`BrowserRouter` in `main.jsx`, `Routes` in `App.jsx`)
sharing a common `Layout` (`Header`, `NavLink`, `Outlet`, `Footer`): the opportunities list
and form (`/`), a detail page per item (`/internships/:id`), an about page (`/about`),
and a 404 page (`*`). Component styles moved from `App.css` to CSS Modules
(`*.module.css`), leaving only global variables and shared utility classes in `index.css`.

## Stage 9: own backend

`json-server` is gone. The API is an Express 5 server in `backend/`, with REST
routes (`/internships`, `/health`), server-side validation (`backend/src/validation.js`),
centralized error handling, and CORS. Data is still kept in memory and resets on restart.

Quick test with `curl` (with the backend running on port 3001):

```bash
curl -s -w ' -> %{http_code}\n' http://localhost:3001/health
curl -s -w ' -> %{http_code}\n' http://localhost:3001/internships
curl -s -w ' -> %{http_code}\n' -X POST http://localhost:3001/internships -H "Content-Type: application/json" -d '{"title":"From curl","demand":"high"}'
curl -s -w ' -> %{http_code}\n' -X POST http://localhost:3001/internships -H "Content-Type: application/json" -d '{"title":""}'
curl -s -w ' -> %{http_code}\n' http://localhost:3001/internships/999
curl -s -w ' -> %{http_code}\n' -X PATCH http://localhost:3001/internships/4 -H "Content-Type: application/json" -d '{"applied":true}'
curl -s -w ' -> %{http_code}\n' -X DELETE http://localhost:3001/internships/4
```

## Stage 10: MariaDB and full CRUD

MariaDB 11.4 runs in Docker Compose. Data lives in three tables (`users`, `categories`,
`internships`) with primary and foreign keys, parameterized SQL queries via `mysql2`,
and a `LEFT JOIN` that brings `category_name` with every opportunity. Full CRUD
(including editing and deleting with confirmation) is available from the detail page.

```bash
cp .env.example .env
docker compose up -d
```

## Status

- [x] Stage 1: static mockup
- [x] Stage 2: data logic in JavaScript
- [x] Stage 3: Vite and React project
- [x] Stage 4: components rendered from data
- [x] Stage 5: local state and events
- [x] Stage 6: data from a mock API
- [x] Stage 7: form and validation
- [x] Stage 8: routing and detail page
- [x] Stage 9: own backend with Express
- [x] Stage 10: MariaDB and full CRUD
- [ ] Stage 11: authentication with JWT

## Verification Checklist (Stage 1)

| ID | Requirement | Where (permalink) | How to check |
| :--- | :--- | :--- | :--- |
| S1-R1 | README: description, fields, sample data, how to run | [README.md](README.md) | read |
| S1-R2 | AI usage section | [README.md#ai-usage](README.md) | read |
| S1-R3 | AI log for stage 1 | [ai-log/etapa-01.md](ai-log/etapa-01.md) | read |
| S1-R4 | header, form (text + select), 3 cards with own data | [mockup/index.html](mockup/index.html) | open the page |
| S1-R5 | finished card looks different (line-through, muted color) | [mockup/style.css](mockup/style.css) | look at card #2 |
| S1-R6 | 2 columns on desktop, 1 under 700px | [mockup/style.css](mockup/style.css) | resize < 700px |
| S1-R7 | visible focus, readable dark theme | [mockup/style.css](mockup/style.css) | Tab key; dark mode |
| S1-R8 | commit "Stage 1" pushed | see commit history | git log |

## Verification Checklist (Stage 2)

| ID | Requirement | Where (permalink) | How to check |
| :--- | :--- | :--- | :--- |
| S2-R1 | JS file linked, logs on page load | [mockup/index.html](mockup/index.html) (script) | open page, F12 |
| S2-R2 | 3+ items with id, name, state, tag | [mockup/internships.js#L8-L12](mockup/internships.js) | read |
| S2-R3 | list, count, search, add, toggle, delete | [mockup/internships.js#L18-L70](mockup/internships.js) | console output |
| S2-R4 | add rejects empty name and invalid tag | [mockup/internships.js#L88-L89](mockup/internships.js) | last 2 console lines |
| S2-R5 | original array unchanged after add | [mockup/internships.js#L84](mockup/internships.js) | console line |
| S2-R6 | README Stage 2 section + AI log | [README.md](README.md), [ai-log/etapa-02.md](ai-log/etapa-02.md) | read |
| S2-R7 | commit "Stage 2" pushed | see commit history | git log |

## Verification Checklist (Stage 3)

| ID | Requirement | Where (permalink) | How to check |
| :--- | :--- | :--- | :--- |
| S3-R1 | npm run dev starts without errors | [frontend/package.json](frontend/package.json) | npm install, npm run dev |
| S3-R2 | app name and counter computed from data | [frontend/src/App.jsx#L14-L24](frontend/src/App.jsx) | edit data, save |
| S3-R3 | data from README, not from the example | [frontend/src/App.jsx#L1-L5](frontend/src/App.jsx) | compare with README |
| S3-R4 | stage 1 styles reused | [frontend/src/App.css](frontend/src/App.css) | look at the page |
| S3-R5 | node_modules ignored, build passes | [frontend/.gitignore](frontend/.gitignore) | npm run build |
| S3-R6 | README Stage 3 section + AI log | [README.md](README.md), [ai-log/etapa-03.md](ai-log/etapa-03.md) | read |
| S3-R7 | commit "Stage 3" pushed | see commit history | git log |

## Verification Checklist (Stage 4)

| ID | Requirement | Where (permalink) | How to check |
| :--- | :--- | :--- | :--- |
| S4-R1 | 2+ components in src/components/ | [frontend/src/components/](https://github.com/GalaxyRider111/InternTrack/tree/29323a3ede774703ddc70c8c7cef3aa78c1016a2/frontend/src/components) | open folder |
| S4-R2 | card receives data through props | [InternshipCard.jsx#L5-L21](https://github.com/GalaxyRider111/InternTrack/blob/29323a3ede774703ddc70c8c7cef3aa78c1016a2/frontend/src/components/InternshipCard.jsx#L5-L21) | read |
| S4-R3 | map + key={id}, no console warnings | [InternshipList.jsx#L9-L15](https://github.com/GalaxyRider111/InternTrack/blob/29323a3ede774703ddc70c8c7cef3aa78c1016a2/frontend/src/components/InternshipList.jsx#L9-L15) | F12, Console |
| S4-R4 | message for empty list | [InternshipList.jsx#L5-L7](https://github.com/GalaxyRider111/InternTrack/blob/29323a3ede774703ddc70c8c7cef3aa78c1016a2/frontend/src/components/InternshipList.jsx#L5-L7) | set array to [] |
| S4-R5 | state changes the card look | [InternshipCard.jsx#L7](https://github.com/GalaxyRider111/InternTrack/blob/29323a3ede774703ddc70c8c7cef3aa78c1016a2/frontend/src/components/InternshipCard.jsx#L7) | toggle an `applied` flag |
| S4-R6 | README Stage 4 section + AI log | [README.md](README.md), [ai-log/etapa-04.md](ai-log/etapa-04.md) | read |
| S4-R7 | commit "Stage 4" pushed | [29323a3](https://github.com/GalaxyRider111/InternTrack/commit/29323a3ede774703ddc70c8c7cef3aa78c1016a2) | commit history |

## Verification Checklist (Stage 5)

| ID | Requirement | Where (permalink) | How to check |
| :--- | :--- | :--- | :--- |
| S5-R1 | list kept in useState, in App | [App.jsx#L17](https://github.com/GalaxyRider111/InternTrack/blob/8967c61dce4dabcceecf0f9f7e83ae24653fb67c/frontend/src/App.jsx#L17) | read |
| S5-R2 | toggling changes state and card look | [App.jsx#L21-L25](https://github.com/GalaxyRider111/InternTrack/blob/8967c61dce4dabcceecf0f9f7e83ae24653fb67c/frontend/src/App.jsx#L21-L25), [InternshipCard.jsx#L7-L13](https://github.com/GalaxyRider111/InternTrack/blob/8967c61dce4dabcceecf0f9f7e83ae24653fb67c/frontend/src/components/InternshipCard.jsx#L7-L13) | click a checkbox |
| S5-R3 | delete removes the item | [App.jsx#L27-L29](https://github.com/GalaxyRider111/InternTrack/blob/8967c61dce4dabcceecf0f9f7e83ae24653fb67c/frontend/src/App.jsx#L27-L29), [InternshipCard.jsx#L25-L31](https://github.com/GalaxyRider111/InternTrack/blob/8967c61dce4dabcceecf0f9f7e83ae24653fb67c/frontend/src/components/InternshipCard.jsx#L25-L31) | click Delete |
| S5-R4 | header counter derived, not in state | [App.jsx#L39](https://github.com/GalaxyRider111/InternTrack/blob/8967c61dce4dabcceecf0f9f7e83ae24653fb67c/frontend/src/App.jsx#L39) | toggle, watch header |
| S5-R5 | immutable updates (no push, splice, assignment) | [App.jsx#L21-L29](https://github.com/GalaxyRider111/InternTrack/blob/8967c61dce4dabcceecf0f9f7e83ae24653fb67c/frontend/src/App.jsx#L21-L29) | read |
| S5-R6 | light / dark toggle: state + data-theme on html | [App.jsx#L32-L36](https://github.com/GalaxyRider111/InternTrack/blob/8967c61dce4dabcceecf0f9f7e83ae24653fb67c/frontend/src/App.jsx#L32-L36), [App.css#L267-L300](https://github.com/GalaxyRider111/InternTrack/blob/8967c61dce4dabcceecf0f9f7e83ae24653fb67c/frontend/src/App.css#L267-L300) | click the button, both system themes |
| S5-R7 | no console warnings; README + AI log | [README.md](README.md), [ai-log/etapa-05.md](ai-log/etapa-05.md) | F12, Console |
| S5-R8 | commit "Stage 5" pushed | [8967c61](https://github.com/GalaxyRider111/InternTrack/commit/8967c61dce4dabcceecf0f9f7e83ae24653fb67c) | commit history |

## Verification Checklist (Stage 6)

| ID | Requirement | Where (permalink) | How to check |
| :--- | :--- | :--- | :--- |
| S6-R1 | npm run api starts, route shows JSON | [package.json#L11](frontend/package.json), [db.json](frontend/db.json) | open http://localhost:3001/internships |
| S6-R2 | data no longer in React code | [App.jsx#L10](frontend/src/App.jsx) (`useState([])`) | read |
| S6-R3 | loading message while waiting | [App.jsx#L110](frontend/src/App.jsx) | `npx json-server --watch db.json --port 3001 --delay 4000` |
| S6-R4 | error message when API is down | [App.jsx#L111-L115](frontend/src/App.jsx) | stop npm run api, refresh |
| S6-R5 | fetch only in api.js, URL from env | [api.js#L2-L10](frontend/src/api.js), [.env.example](frontend/.env.example) | search for fetch |
| S6-R6 | README Stage 6 section + AI log | [README.md](README.md), [ai-log/etapa-06.md](ai-log/etapa-06.md) | read |
| S6-R7 | commit "Stage 6" pushed | link to the commit (after push) | commit history |

## Verification Checklist (Stage 7)

| ID | Requirement | Where (permalink) | How to check |
| :--- | :--- | :--- | :--- |
| S7-R1 | controlled form: value + onChange on every field | [InternshipForm.jsx#L81-L162](frontend/src/components/InternshipForm.jsx) | read |
| S7-R2 | empty title shows an error, nothing is sent | [InternshipForm.jsx#L28-L39](frontend/src/components/InternshipForm.jsx) (validate) | submit empty, watch Network |
| S7-R3 | added item shows in the list and survives refresh | [App.jsx#L39-L42](frontend/src/App.jsx) (handleAdd), [api.js#L21-L23](frontend/src/api.js) | add, refresh |
| S7-R4 | toggle and delete survive refresh | [App.jsx#L44-L61](frontend/src/App.jsx) | toggle/delete, refresh |
| S7-R5 | button disabled while sending, form cleared only on success | [InternshipForm.jsx#L50-L78](frontend/src/components/InternshipForm.jsx) | `--delay 3000`; stop API and submit |
| S7-R6 | tw.json and the data-testid attributes | [tw.json](tw.json), [InternshipCard.jsx](frontend/src/components/InternshipCard.jsx) | querySelectorAll in the console |
| S7-R7 | README Stage 7 section + AI log | [README.md](README.md), [ai-log/etapa-07.md](ai-log/etapa-07.md) | read |
| S7-R8 | commit "Stage 7" pushed | link to the commit (after push) | commit history |

## Verification Checklist (Stage 8)

| ID | Requirement | Where (permalink) | How to check |
| :--- | :--- | :--- | :--- |
| S8-R1 | header navigation changes page without reload | [App.jsx](frontend/src/App.jsx), [Layout.jsx#L32-L40](frontend/src/components/Layout.jsx) | click links, watch Network |
| S8-R2 | click on an item opens its detail page | [InternshipCard.jsx#L36-L42](frontend/src/components/InternshipCard.jsx), [InternshipDetailPage.jsx](frontend/src/pages/InternshipDetailPage.jsx) | click a title |
| S8-R3 | refresh on the detail URL works; missing id shows an error | [InternshipDetailPage.jsx#L13-L48](frontend/src/pages/InternshipDetailPage.jsx) | refresh /internships/1, open /internships/999 |
| S8-R4 | unknown URL shows the app 404 page | [App.jsx#L16](frontend/src/App.jsx) (`path="*"`), [NotFoundPage.jsx](frontend/src/pages/NotFoundPage.jsx) | open /ceva |
| S8-R5 | each component has its `.module.css`; `index.css` only shared styles | `frontend/src/components`, `frontend/src/pages`, [index.css](frontend/src/index.css) | read |
| S8-R6 | `data-testid` attributes from tables 7.3 and 8.2; detail route `/<resource>/:id` | [Layout.jsx](frontend/src/components/Layout.jsx), [InternshipCard.jsx](frontend/src/components/InternshipCard.jsx), [InternshipDetailPage.jsx](frontend/src/pages/InternshipDetailPage.jsx), [NotFoundPage.jsx](frontend/src/pages/NotFoundPage.jsx) | querySelector in the console |
| S8-R7 | README Stage 8 section + AI log | [README.md](README.md), [ai-log/etapa-08.md](ai-log/etapa-08.md) | read |
| S8-R8 | commit "Stage 8" pushed | link to the commit (after push) | commit history |

## Verification Checklist (Stage 9)

| ID | Requirement | Where (permalink) | How to check |
| :--- | :--- | :--- | :--- |
| S9-R1 | npm run dev in backend/ starts the API on 3001 | [backend/package.json](backend/package.json), [server.js](backend/src/server.js) | run it, open /health |
| S9-R2 | all five routes answer with the right codes | [routes/internships.js#L26-L62](backend/src/routes/internships.js) | curl commands from README |
| S9-R3 | invalid data returns 400 with a clear message | [validation.js#L5-L85](backend/src/validation.js) | POST with empty title |
| S9-R4 | React app works with json-server removed | [frontend/package.json](frontend/package.json), [api.js#L8-L11](frontend/src/api.js) | stop everything but backend |
| S9-R5 | no CORS errors in the browser console | [app.js#L7](backend/src/app.js) (cors) | open console |
| S9-R6 | README Stage 9 section + AI log | [README.md](README.md), [ai-log/etapa-09.md](ai-log/etapa-09.md) | read |
| S9-R7 | commit "Stage 9" pushed | link to the commit (after push) | commit history |

## Verification Checklist (Stage 10)

| ID | Requirement | Where (permalink) | How to check |
| :--- | :--- | :--- | :--- |
| S10-R1 | three tables with primary and foreign keys | [database/schema.sql#L16-L46](database/schema.sql) | read |
| S10-R2 | data survives server and container restart | [docker-compose.yml](docker-compose.yml) (volume) | restart, refresh |
| S10-R3 | list shows the category name via JOIN | [routes/internships.js#L9-L14](backend/src/routes/internships.js) (`SELECT_INTERNSHIP`) | open the list |
| S10-R4 | add, edit, toggle, delete from the UI | [InternshipDetailPage.jsx#L43-L57](frontend/src/pages/InternshipDetailPage.jsx) | try each |
| S10-R5 | no SQL built from client values | [routes/internships.js](backend/src/routes/internships.js) (all queries use `?`) | search for `${` in queries |
| S10-R6 | `.env` not on GitHub, app user is not root | [.gitignore](.gitignore), [backend/.env.example](backend/.env.example) | repo file list |
| S10-R7 | `compose up` starts the DB, `down -v` resets it | [docker-compose.yml](docker-compose.yml) | run both |
| S10-R8 | README Stage 10 section + AI log | [README.md](README.md), [ai-log/etapa-10.md](ai-log/etapa-10.md) | read |
| S10-R9 | commit "Stage 10" pushed | link to the commit (after push) | commit history |