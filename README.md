<<<<<<< HEAD
# HikeMate

Discover hiking trails across India, from the Sahyadri forts to the Himalaya, check whether the next few days are good for a
hike, and keep a log of every summit.

![HikeMate landing page](docs/screenshots/home.jpg)

## What it does

- **Explore** 49 well-known treks in 12 states with search, filters (difficulty, state, season, distance),
  sorting, pagination and a list or map view. Filters live in the URL, so a search can be
  shared or bookmarked.
- **Trail pages** have a real photo of the place, key numbers, a map, the live summit
  elevation, sunrise and sunset, and a **7-day forecast**. Each day gets a hike-ability
  score (rain, wind, heat, cold and storms), and the best day is marked.
- **Signed in** (Google or email and password), you can log hikes (date, time taken, rating,
  notes), edit or delete them, save trails to a wishlist, and write one review per trail.
- **Dashboard** with totals, a hikes-per-month chart, difficulty split, a yearly goal, a
  month streak, personal records, badges and the full history.
- **Profile** to change your display name, see a summary, or delete all your data.
- Dark mode, responsive layout, keyboard and screen-reader friendly, loading skeletons, and
  empty and error states everywhere.

| Trail page                                       | Dashboard                                                 |
| ------------------------------------------------ | --------------------------------------------------------- |
| ![Trail detail page](docs/screenshots/trail.jpg) | ![Dashboard in dark mode](docs/screenshots/dashboard.jpg) |

![Explore page with filters and real trail photos](docs/screenshots/explore.jpg)

## Tech stack

| Part    | Choices                                                                                                                                                 |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Client  | React 18, Vite, React Router, TanStack Query, Tailwind CSS, Leaflet + OpenStreetMap, Recharts, Firebase Auth                                            |
| API     | Node 20+, Express 5, MongoDB + Mongoose, zod validation, firebase-admin, helmet, CORS, rate limiting, pino logging, OpenAPI at `/api/docs`              |
| Data    | Curated trail dataset (approximate numbers, clearly marked), Open-Meteo for forecasts and elevation, photos from Wikimedia Commons                      |
| Quality | ESLint, Prettier, `node:test` + supertest + mongodb-memory-server, Vitest + Testing Library, Playwright (incl. axe accessibility scans), GitHub Actions |

## Run it locally

You need **Node 20 or newer**. MongoDB is optional: `MONGODB_URI=memory` starts a throwaway
in-memory database and fills it with the trails.

```bash
npm install
cp server/.env.example server/.env          # works as is for browsing trails
cp client/.env.example client/.env.local    # add Firebase web config to enable sign-in
npm run dev
```

Open **http://localhost:5173**. The API runs on http://localhost:4000, with its docs at
http://localhost:4000/api/docs.

> Opening `client/dist/index.html` straight from the file system shows a blank page. A
> React app has to be served over HTTP: use `npm run dev`, or `npm run build` then
> `npm run preview -w client` (http://localhost:4173, with the API running).

Without Firebase settings, everything public works (explore, trail pages, forecasts), and
sign-in shows a "not configured" notice. To enable accounts, create a Firebase project, turn
on the Google and Email/Password providers, then fill in both `.env` files (each variable is
explained in the `.env.example` files).

### Useful commands

| Command                             | What it does                                                  |
| ----------------------------------- | ------------------------------------------------------------- |
| `npm run dev`                       | API on :4000 and client on :5173                              |
| `npm run lint` / `npm run format`   | ESLint / Prettier                                             |
| `npm test`                          | Server tests, then client tests                               |
| `npm run build`                     | Production build of the client                                |
| `npm run e2e`                       | Playwright browser tests (starts the API and client itself)   |
| `npm run seed -w server`            | Insert or update the trail dataset in MongoDB (idempotent)    |
| `npm run check:elevation -w server` | Compare the dataset's summit coordinates with real elevations |
| `docker compose up -d`              | Optional local MongoDB on port 27017                          |

## How it is built

```
client (React)  ──/api/v1──▶  Express API  ──▶  MongoDB
      │                          │   └──────▶  Open-Meteo (forecast, elevation; cached 10 min)
      └── Firebase Auth ──ID token──▶ verified with firebase-admin
```

- **Layers on the API:** routes → controllers → services → models. Controllers only read
  the request and send the response; business logic (hike-ability scoring, stats, badges)
  lives in services as plain functions that are easy to test.
- **Security:** the API never trusts a user id from the client. Every protected query uses
  the uid from the verified Firebase token, so one user can never read or change another
  user's hikes. Input is validated with zod; helmet, CORS and rate limits are on.
- **Errors** always look the same: `{ "error": { "code", "message", "details"? } }`.
- **Client data** goes through TanStack Query hooks (caching, retries, invalidation after
  changes). Heavy parts (map, charts) load only on the pages that use them.

More detail: [docs/SDLC.md](docs/SDLC.md) (how it was planned, built and tested),
[docs/INTERVIEW_NOTES.md](docs/INTERVIEW_NOTES.md) (design decisions and trade-offs),
[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) (Atlas + Render + Netlify/Vercel).

## Testing

- **Server:** API tests against a real in-memory MongoDB, with Firebase replaced by a fake
  token verifier. They cover validation, auth, user isolation, stats, badges, reviews,
  wishlist, delete-my-data and the weather service with a mocked Open-Meteo.
- **Client:** component and unit tests (forms, filters, error boundary, API client).
- **Browser (Playwright):** smoke tests of every public page, the weather-outage path,
  dark mode, the mobile menu, and an axe-core accessibility scan of each page in light and
  dark mode. An opt-in test walks through the whole signed-in journey against a real
  Firebase project (skipped in CI because it needs a test account).

## Honest limitations

- Trail numbers (distance, gain, time) are **approximate**, taken from common trek
  descriptions, and every trail says so. Coordinates were checked against real elevation
  data.
- The trails are a curated dataset of 49 treks. The Hiking Project API that once offered
  trail data was shut down in 2020.
- The yearly goal is stored in the browser (localStorage), so it does not follow you to
  another device.
- Forecast scores are a simple, documented heuristic, not professional safety advice.
- Weather is cached in memory per API instance, which is fine for one server but would need
  a shared cache (e.g. Redis) when scaling out.

## Credits

Weather and elevation by [Open-Meteo](https://open-meteo.com/). Maps ©
[OpenStreetMap](https://www.openstreetmap.org/copyright) contributors. Trail photos by
Wikimedia Commons contributors under open licences; each author and licence is listed on
the trail page and on the in-app **Photo credits** page.
=======
# HikeMate
>>>>>>> 44d8a9b90464e9ca45b0423d36608ab5b8d0b19c
