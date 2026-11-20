# AI Log — Stage 8: Routing and Component Styling

## Tools used

| Tool | Used for |
| :--- | :--- |
| Antigravity | Implementing Stage 8 in InternTrack: installing `react-router-dom`, wrapping `App` with `BrowserRouter`, creating `constants.js`, adding `fetchInternship(id)` in `api.js`, splitting `App.css` into `index.css` and `*.module.css` CSS Modules, adding `Layout`, `InternshipsPage`, `InternshipDetailPage`, `AboutPage`, and `NotFoundPage`, preserving `data-testid` attributes and adding the Stage 8 ones, updating `README.md`, and drafting this log |

---

## Relevant conversations

### Antigravity — Multi-page routing with React Router and CSS Modules

**Prompt 1:**
> Integrate all the steps from the Stage 8 guide into InternTrack, keeping the essential requirements while adapting the rest to the project's Neo-Brutalist Bento Grid design.

**Response summary:**
`react-router-dom` was installed in `frontend/`, and `main.jsx` now wraps `<App />` in `<BrowserRouter>` and imports `./index.css`. `App.jsx` was simplified into a clean route map inside `<Layout />`:
- `/` → `InternshipsPage` (holds the list state, stats tiles, add form, and opportunity cards)
- `/internships/:id` → `InternshipDetailPage` (matches the `resource` key in `tw.json`)
- `/about` (plus `/despre` alias) → `AboutPage`
- `*` → `NotFoundPage`

---

**Prompt 2:**
> How are styles organized without losing the Bento Grid + Neo-Brutalist look and without breaking automated checks?

**Response summary:**
`App.css` was replaced by `src/index.css` (global variables, light/dark themes, base typography, `.panel`, `.btn`, `.btn-danger`, `.badge`, `.info`, `.empty`, `.error`) and per-component/page CSS Modules (`Layout.module.css`, `InternshipCard.module.css`, `InternshipList.module.css`, `InternshipForm.module.css`, `InternshipsPage.module.css`, `InternshipDetailPage.module.css`). Fixed options and lookup maps (`DEMANDS`, `DEMAND_LABELS`, `WORK_MODES`, `WORK_MODE_LABELS`) were centralized in `src/constants.js`. On `InternshipCard`, `<label>` was replaced by `<div className={styles.main}>` with `aria-label` on the checkbox so clicking the `<Link data-testid="item-link">` navigates cleanly to `/internships/:id` without toggling the checkbox.

---

**Prompt 3:**
> How does the detail page handle loading, missing items, and route parameter changes?

**Response summary:**
`InternshipDetailPage` reads `id` from `useParams()` and runs a `useEffect` with dependency `[id]` calling `fetchInternship(id)` from `api.js` with an `ignore` cleanup flag. While waiting it shows `data-testid="loading"`, on HTTP 404 or network error it displays `data-testid="error"` with a `<Link to="/">` back to the list, and on success it renders `data-testid="detail"` with `data-testid="detail-title"`, the CV match score bar, and a `<dl>` listing company, work mode, demand, CV match, deadline, status, and ID.

---

## Tests performed

- `npm run build`: compiled 39 modules cleanly with Vite into `dist/` (0 errors).
- `npm run lint`: `oxlint` passed with 0 warnings and 0 errors across all 13 files.
- Verified that `fetch(` is only called inside `frontend/src/api.js`.
- Verified all `data-testid` attributes required by Tables 7.3 and 8.2 are present (`nav`, `form`, `form-title`, `form-company`, `form-demand`, `form-workMode`, `form-cvMatch`, `form-deadline`, `form-error`, `form-submit`, `loading`, `error`, `empty`, `item`, `item-toggle`, `item-link`, `item-delete`, `detail`, `detail-title`, `not-found`).

---

## What I learned in Stage 8

- How to set up client-side routing in a Single Page Application with `BrowserRouter`, `Routes`, `Route`, `Outlet`, `NavLink`, `Link`, and `useParams`.
- How `NavLink` automatically applies an active style via `{ isActive }` and why `end` is required on the root `"/"` route.
- How to scope styles per component using CSS Modules (`*.module.css`) while keeping global CSS custom properties and shared utility classes in `index.css`.
- How `useEffect` with `[id]` re-fetches data when navigating between detail pages and handles `404` responses cleanly.

