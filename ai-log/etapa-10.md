# AI Log — Stage 10: Persistence and Full CRUD (MariaDB)

## Tools used

| Tool | Used for |
| :--- | :--- |
| Antigravity | Configuring Docker Compose (`docker-compose.yml`, `.env.example`, `.gitignore`), setting up container persistence and healthcheck parameters, updating `README.md`, and drafting this log |

---

## Relevant conversations

### Antigravity — Docker Compose configuration and documentation

**Prompt 1:**
> Help me configure `docker-compose.yml` for MariaDB 11.4 in InternTrack with persistent storage, a healthcheck, automatic initialization from `database/schema.sql`, and clean environment setup (`.env.example` and `.gitignore`).

**Response summary:**
Configured `docker-compose.yml` running `mariadb:11.4` with a named volume (`db_data`), a container healthcheck, and a bind mount mapping `database/schema.sql` into `/docker-entrypoint-initdb.d/01-schema.sql`. Added root `.gitignore` and matching `.env.example` files so `.env` stays out of Git and the container uses a dedicated non-root `interntrack` database user.

---

**Prompt 2:**
> How should I verify container persistence and perform a clean volume reset in Docker Compose?

**Response summary:**
Outlined the workflow for confirming data persistence across container restarts using `docker compose down` followed by `docker compose up -d`, as well as performing a full database reset with `docker compose down -v` and `docker compose up -d` so the initialization script in `/docker-entrypoint-initdb.d` runs again.

---

**Prompt 3:**
> Update `README.md` with the Stage 10 setup instructions (Docker Compose startup, environment variables, and updated tech stack) and structure this Stage 10 AI log.

**Response summary:**
Updated `README.md` with instructions for configuring `.env` from `.env.example`, starting and resetting the MariaDB service via Docker Compose, and running the application locally. Drafted and formatted the Stage 10 AI log summarizing the Docker configuration assistance, verification steps, and key takeaways.

---

## Tests performed

- `docker compose up -d` & `docker compose ps`: `interntrack-db` (`mariadb:11.4`) reached `healthy`; `SHOW TABLES` and `information_schema.KEY_COLUMN_USAGE` confirmed all 3 tables and both foreign keys; `LEFT JOIN` returned all 4 seeded rows including `NULL` category.
- Tested Express API against MariaDB:
  - `GET /categories` → `200` (`CNC & Engineering`, `IT`, `Legal`).
  - `GET /internships` → `200`, 4 rows, `applied` mapped to JS `boolean`, `category_name` populated via `LEFT JOIN`.
  - `POST /internships` with `category_id: 1` → `201` with `category_name: "IT"` and `created_at`.
  - `POST /internships` with invalid `category_id: 99` → `400` (`{"error":"Category does not exist"}`).
  - `POST /internships` with SQLi payload `x'); DROP TABLE internships; --` → `201` stored safely as plain text; `GET /internships/1 OR 1=1` → `400` (`{"error":"Invalid id"}`).
  - `PATCH /internships/5` and `DELETE` → `200` and `204`.
- Persistence & reset: verified edited row `id: 5` survived `docker compose down` + `docker compose up -d`, and `docker compose down -v` + `docker compose up -d` reset the database cleanly back to the 4 seeded rows.
- `npm --prefix frontend run build` and `npm --prefix frontend run lint`: passed with 0 warnings and 0 errors; verified all 24 `data-testid` attributes.

---

## What I learned in Stage 10

- How to run `mariadb:11.4` in Docker Compose with a named volume (`db_data`), healthchecks, automatic schema initialization via `/docker-entrypoint-initdb.d/01-schema.sql`, a dedicated non-root database user (`interntrack`), and safe environment management using `.env.example` and `.gitignore`.
- How to verify volume persistence across restarts (`docker compose down` / `up -d`) versus performing a clean database reset (`docker compose down -v`).
- How to write a relational schema (`database/schema.sql`) starting with `SET NAMES utf8mb4;` across three tables (`users`, `categories`, `internships`), using primary keys, foreign key actions (`ON DELETE CASCADE` for `user_id`, `ON DELETE SET NULL` for `category_id`), `ENUM` columns kept in sync with `constants.js` and `validation.js`, and `BOOLEAN` fields (`applied`).
- How to configure a `mysql2/promise` connection pool in `backend/src/db.js`, load environment variables via `import "dotenv/config"`, and verify database connectivity on startup with a `SELECT 1` check in `backend/src/server.js`.
- How to prevent SQL injection by using `?` placeholders for all client-supplied values in `backend/src/routes/internships.js`, combine tables with `LEFT JOIN categories` to expose `category_name` across list, detail, create, and update responses, and normalize MariaDB's `0/1` values back to JavaScript booleans using `Boolean(row.applied)`.
- How to expose relational lookup data via `GET /categories` (`backend/src/routes/categories.js`), validate `category_id` in `validation.js`, and catch MariaDB foreign key violations (`ER_NO_REFERENCED_ROW_2`) inside Express's 4-parameter error handler in `app.js` to return clean `400` responses.
- How to refactor `InternshipForm.jsx` into a reusable controlled component for both creating and editing records via props (`categories`, `initial`, `onSubmit`, `submitLabel`, `resetAfterSave`, `showStatus`), adding a category `<select>` (`form-category_id`) and an edit-only status checkbox (`form-applied`) while keeping automated `data-testid` hooks intact.
- How to fetch independent endpoints in parallel with `Promise.all` in `InternshipsPage.jsx`, prepend newly created records to match server ordering, render `category_name` in `InternshipCard.jsx`, and implement full detail-page CRUD (view, edit via `detail-edit`, and confirmed delete via `detail-delete` + `navigate("/")`) in `InternshipDetailPage.jsx` alongside `tw.json` and `AboutPage.jsx` updates.