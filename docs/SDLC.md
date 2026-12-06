# HikeMate: software development life cycle

How HikeMate was planned, built, tested and prepared for release. The project followed an
iterative model: small phases, each ending with the same quality gate and a commit.

## 1. Requirements

**Problem.** Hikers in India piece together trail facts, weather and their own
records from many places. HikeMate puts them in one app.

**Users.** Weekend hikers who want to (1) find a trail that suits them, (2) choose a good day
to go, and (3) keep a record of what they have done.

**Functional requirements**

| Area     | Requirement                                                                                     |
| -------- | ----------------------------------------------------------------------------------------------- |
| Explore  | Search, filter (difficulty, state, season, distance), sort, paginate, list or map               |
| Trail    | Key stats, photo, map, live elevation, sunrise and sunset, 7-day hike-ability forecast, reviews |
| Accounts | Google and email/password sign-in                                                               |
| Logging  | Create, edit and delete hikes; wishlist; one review per trail                                   |
| Progress | Totals, monthly chart, difficulty split, yearly goal, streak, records, badges                   |
| Privacy  | A user only ever sees their own data, and can delete all of it                                  |

**Non-functional requirements:** responsive, accessible (WCAG 2.1 AA as the target), dark
mode, fast first load, clear loading, empty and error states, no secrets in git, honest
data (approximate numbers are labelled as such).

**Constraints.** Free services only (MongoDB Atlas M0, Render, Netlify or Vercel, Firebase
Spark, Open-Meteo without a key). No paid trail API exists any more (Hiking Project closed
in 2020), so trail data is a curated dataset.

## 2. Design

- **Architecture:** React SPA → REST API (`/api/v1`) → MongoDB. The API is layered (routes,
  controllers, services, models) and documented with OpenAPI at `/api/docs`.
- **Data model:** `Trail` (with indexes matching the filters), `Hike` (uid + trail + date),
  `Review` (unique per uid + trail), `WishlistItem` (unique per uid + trail).
- **Auth design:** Firebase issues ID tokens; the API verifies them and takes the uid only
  from the verified token.
- **Error contract:** every error is `{ error: { code, message, details? } }`, so the client
  handles errors in one place.
- **UI design:** a small design system (buttons, inputs, cards, badges, skeletons, empty and
  error states) on a forest, sand and ember palette, with Fraunces headings and Inter text.

## 3. Implementation phases

| Phase | Scope                                                                           | Commit(s)                       |
| ----- | ------------------------------------------------------------------------------- | ------------------------------- |
| 0     | Monorepo, ESLint, Prettier, CI, docker-compose, health endpoint                 | `chore: scaffold …`             |
| 1     | Trail model, dataset, search API, Open-Meteo forecast and hike-ability score    | `feat(server): trail data …`    |
| 2     | Firebase auth, hikes, stats and badges, wishlist, reviews, delete-my-data, docs | `feat(server): auth, hikes …`   |
| 3     | Real Atlas and Firebase connected and verified with a real token                | `fix(server)`, `chore(client)`  |
| 4     | Client design system, layout, routing, auth screens, dark mode                  | `feat(client): design system …` |
| 5     | Explore page (filters, map), trail detail with forecast                         | `feat(client): explore page …`  |
| 6     | Hike logging, reviews, wishlist, dashboard, profile                             | `feat(client): hike logging …`  |
| 7     | Real trail photos, accessibility and contrast pass, responsive checks           | `feat: real trail photos …`     |
| 8     | Documentation, deployment configuration, final verification                     | `docs: …`                       |
| 9     | Treks across India (49 in 12 states), state filter, multi-day treks, footer     | `feat: trails across India …`   |

**Quality gate at the end of every phase:** lint, format check, all tests, production
build, and a check in a real browser (Playwright) for blank pages and console errors.
Commits follow Conventional Commits.

## 4. Testing

| Level             | Tools                                     | What it proves                                                   |
| ----------------- | ----------------------------------------- | ---------------------------------------------------------------- |
| Unit              | node:test, Vitest                         | Scoring, stats, badges, form validation and conversion           |
| API integration   | supertest + mongodb-memory-server         | Real routes against a real database: validation, auth, isolation |
| Component         | Testing Library                           | Forms, filters and error boundary behave as a user expects       |
| End to end        | Playwright                                | Every public page loads without console errors; key flows work   |
| Accessibility     | axe-core in Playwright                    | No WCAG 2.1 A/AA violations on public pages, light and dark      |
| Signed-in journey | Playwright + a throwaway Firebase account | Log, edit, review, wishlist, goal, rename and delete-my-data     |
| Data integrity    | node:test                                 | Every trail has a credited photo and its image files             |

External services are replaced in automated tests: Firebase by an injected fake verifier,
Open-Meteo by a mocked `fetch`. The signed-in browser test runs only when test credentials
are provided, because it uses a real Firebase project.

## 5. Problems found and fixed

Real issues caught by the process, which make good examples of why each check exists:

- **Elevation check:** comparing coordinates with real elevation data found 9 map pins in
  the wrong place, which were fixed, and 3 trails that could not be placed reliably, which
  were removed.
- **Elevation check, again:** extending the dataset to all of India flagged 10 new pins.
  They were corrected with OpenStreetMap place data; two are documented exceptions where
  the elevation model is too coarse.
- **Screenshot review:** dark mode never darkened the page background (a Tailwind `dark:`
  variant on `<html>` can never match). Fixed, and a test now checks the computed colour.
- **axe scan:** white text on the orange accent buttons had 2.7:1 contrast, and small
  labels and orange links were also below 4.5:1. Fixed by changing colour tokens; the scan
  now passes in both themes.
- **Signed-in test:** clearing a hike's rating or duration in the edit form was silently
  ignored. The API now accepts `null` to remove a value, with tests on both sides.
- **Browser smoke test:** an effect that returned a value crashed Chromium on navigation.
  Fixed, and caught before release.
- **Map pin:** the visual marker was drawn 12 px away from its click target. Fixed.
- **Disk usage:** force-stopped in-memory databases left large temporary folders behind.
  The dev database now reuses one fixed folder that is emptied on start.

## 6. Deployment

Atlas (database), Render (API, `render.yaml` blueprint) and Netlify or Vercel (static
client, SPA fallback files included). Step by step: [DEPLOYMENT.md](DEPLOYMENT.md).
GitHub Actions runs lint, format check, tests, build and the browser tests on every push
and pull request.

## 7. Maintenance

- `npm run seed -w server` re-applies the dataset safely (idempotent upserts).
- `npm run check:elevation -w server` re-validates coordinates after data changes.
- `npm audit`: one known finding (`@grpc/grpc-js` via Firestore inside the `firebase`
  package). HikeMate imports only `firebase/app` and `firebase/auth`, so it is never in the
  built bundle (checked in `client/dist`).
- Rotate credentials if they are ever exposed: new Firebase service-account key, new Atlas
  password, then update the hosting variables.
