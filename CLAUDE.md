# HikeMate: working notes for Claude

HikeMate is a hiking trail explorer: discover trails, check conditions before you go, and log completed hikes.
The product name is **HikeMate** everywhere (titles, navbar, docs, package names). Never use another name.

## Rules

- Work phase by phase. At the end of each phase: run lint, tests and build, check the app in a real
  browser (Playwright) for blank pages and console errors, fix problems, then commit (conventional commits).
- Never claim something works unless it was run. Never fabricate data, test results or screenshots.
  Trail numbers are approximate and marked `dataQuality: "approximate"`.
- Keep code simple and readable. Comment only where the reason is not obvious. No clever abstractions,
  no unused code. Every file must be explainable in an interview.
- Never commit secrets. Every env variable is listed in the matching `.env.example`.
- Every protected query is scoped by the uid from the verified Firebase token, never from the client.

## Stack

- **server/**: Node 20+, Express 5, MongoDB + Mongoose, zod validation, helmet, cors, express-rate-limit,
  pino-http, firebase-admin. Tests: `node:test` + supertest + mongodb-memory-server.
- **client/**: React 18 + Vite, React Router, TanStack Query, Tailwind CSS v3, lucide-react, Recharts,
  react-hot-toast, Leaflet + OpenStreetMap, Firebase Auth. Tests: Vitest + Testing Library.
- External data: Open-Meteo (forecast + elevation, no key). Trails come from a curated seed dataset
  (the Hiking Project API was shut down in 2020).
- Quality: ESLint 10 (flat config) + Prettier, Playwright smoke test, GitHub Actions CI.

## Commands (run from the repo root)

| Command          | What it does                                               |
| ---------------- | ---------------------------------------------------------- |
| `npm install`    | Install both workspaces                                    |
| `npm run dev`    | API on :4000 and client on :5173 (Vite proxies `/api`)     |
| `npm run lint`   | ESLint for the whole repo                                  |
| `npm run format` | Prettier write (`format:check` in CI)                      |
| `npm test`       | Server tests, then client tests                            |
| `npm run build`  | Production build of the client                             |
| `npm run e2e`    | Playwright browser smoke test (starts API + client itself) |

`e2e/signed-in.spec.js` runs only with `E2E_EMAIL` and `E2E_PASSWORD` set (a throwaway Firebase
email/password user against the dev servers); it cleans up with Delete my data. Skipped in CI.
| `npm run seed -w server` | Insert/update the trail dataset (idempotent) |
| `npm run check:elevation -w server` | Compare seed coordinates with Open-Meteo elevation |

`MONGODB_URI=memory` runs an in-memory MongoDB, so no database install is needed for local dev.
Docker users can run `docker compose up -d` and use `mongodb://localhost:27017/hikemate`.

## Folder conventions

```
server/src/
  config/       env validation, database connection
  routes/       URL -> middleware -> controller wiring, one file per resource
  controllers/  read the request, call a service, send the response (no business logic)
  services/     business logic and external APIs (Open-Meteo)
  models/       Mongoose schemas and indexes
  middleware/   auth, validation, error handling
  validators/   zod schemas for request input
  utils/        small shared helpers (AppError, logger)
  data/         curated trail dataset (approximate numbers)
  docs/         hand-written OpenAPI spec (served at /api/docs); update it with every route change
shared/         pure code used by both API and client (forecast scoring)
server/scripts/ seed and elevation-check scripts
server/test/    one *.test.js per feature
client/src/
  components/   reusable UI (ui/ holds the button/input/card/badge set)
  pages/        one component per route
  hooks/        data hooks built on TanStack Query
  lib/          api client, firebase, formatting helpers
e2e/            Playwright smoke tests
docs/           SDLC, interview notes, deployment guide, screenshots
```

`MONGODB_URI=memory` stores its throwaway data in `%TEMP%/hikemate-memory-db`, emptied on every start
(force-killed servers used to leave a 190 MB folder behind per run).

Known audit finding: `@grpc/grpc-js` via Firestore inside the `firebase` package. We only import
`firebase/app` and `firebase/auth`, so it is never bundled (checked in `client/dist`).

Tests fake Firebase with `setTokenVerifier(fakeVerifier)` (see server/test/helpers.js).
The yearly hiking goal is stored in the browser (localStorage), not in the API.

Error responses always look like `{ "error": { "code": "...", "message": "...", "details"?: [...] } }`.

Trail photos are real Wikimedia Commons photos, each checked by eye to show that place. Credits live in
`server/src/data/trailPhotos.js`; files in `client/public/photos/{slug}-{640,1280,1920}.webp`.
`server/test/photos.test.js` fails if a trail lacks a credited photo or its files.
Trails cover India (49 treks, 12 states); Explore filters by `state` (`GET /api/v1/trails/states`).
Multi-day treks carry `days`; `durationHours` is walking time. Pins that fail the elevation check are
fixed with OpenStreetMap (Nominatim) coordinates; documented exceptions live in `CONFIRMED` in
`server/scripts/checkElevation.js`.
`e2e/a11y.spec.js` runs axe (WCAG 2.1 AA) on every public page in light and dark mode.
