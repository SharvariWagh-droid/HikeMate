# HikeMate: interview notes

Short answers to the questions an interviewer is likely to ask, with the reasoning behind
each decision. Every point can be shown in the code.

## The 30-second pitch

HikeMate is a full-stack trail explorer for India. You can browse 49 treks in 12 states,
see a 7-day forecast scored for hiking, and once signed in, log hikes and track progress
on a dashboard. It is a React + Vite client and an Express + MongoDB API, with Firebase for
sign-in, tested at three levels (API, components, real browser) and checked in CI.

## Architecture

**Why routes → controllers → services → models?** Each layer has one job. Routes wire a URL
to middleware (auth, validation). Controllers translate HTTP to a function call. Services
hold the logic. Models describe the data. Example: `computeStats` in
`server/src/services/stats.js` is a pure function, so it is tested with plain objects and no
database or HTTP.

**Why a monorepo with npm workspaces?** One `npm install`, one lint config, one CI job, and
the client and API change together in a single commit.

**Why TanStack Query instead of `useEffect` + `fetch`?** It handles caching, loading and
error states, retries, and refetching after a change (`invalidateQueries`) in a standard
way, so components stay small. Query keys like `['trails', filters]` make caching per
filter automatic.

**Why keep Explore filters in the URL?** The back button works, a filtered search can be
bookmarked or shared, and a refresh does not lose state.

## Security

**How do you stop one user reading another user's data?** The client sends a Firebase ID
token. `requireAuth` verifies it with firebase-admin and sets `req.user.uid`. Every query
for hikes, reviews or wishlist items filters by that uid. The client never sends a user id.
Asking for someone else's hike returns 404, not 403, so the API does not reveal that it
exists. Tests prove this with two fake users (`asAlice`, `asBob`).

**What else?** zod validates every input (strict objects reject unknown fields), helmet sets
security headers, CORS allows only the client origin, rate limits are stricter on writes,
the JSON body is capped at 20 kB, and unexpected errors are logged but answered with a
generic message, so internals never leak.
Secrets live only in `.env` files that git ignores; `.env.example` lists every variable.

**Are the Firebase web keys in the client a secret?** No. They identify the project;
security comes from the token verification on the API and the authorised-domains list in
Firebase.

## Data and external APIs

**Where do trails come from?** A curated dataset. The Hiking Project API was shut down in
2020, and making numbers up would be dishonest, so every trail is marked
`dataQuality: "approximate"` and the UI says so. A script compares each summit coordinate
with Open-Meteo's elevation data; it caught 9 pins in the wrong place, which I fixed, and 3
trails I removed because I could not place them reliably. When the dataset grew to all of
India it flagged 10 more pins; I corrected them with OpenStreetMap's named peaks, lakes and
passes. Two stay as documented exceptions (Roopkund, a small lake in a steep bowl, and
Kheerganga, a slope meadow) where OpenStreetMap confirms the spot but the ~90 m elevation
model reads low.

**How does the hike-ability score work?** Every day starts at 100 and loses points: rain
chance × 0.4, extra for heavy rain totals, strong gusts, heat above 32 °C, cold below 5 °C,
and thunderstorms. 75+ is Great, 50+ Fair, 25+ Poor, below that Avoid. The best day is the
highest score of at least 50. It is a deliberately simple, explainable heuristic, and the
reasons are shown next to each score.

**What if Open-Meteo is down?** Forecasts are cached in memory for 10 minutes per trail. If
the forecast call fails the API returns `502 WEATHER_UNAVAILABLE`, and the trail page still
shows everything else with a friendly message. A Playwright test blocks the weather request
to prove that. Elevation is optional (`Promise.allSettled`), so its failure never breaks
the forecast.

**Why are photos stored in the app instead of linking to Wikimedia?** Each photo was checked
by eye to make sure it really shows that trail. Optimised WebP copies (640, 1280 and
1920 px) load faster and work offline, and the visitor's browser makes no requests to a
third party. The CC licences require credit, so the author and licence appear under each
photo and on a Photo credits page.

## Frontend quality

**Accessibility:** semantic landmarks and headings, a skip link, visible focus rings, labels
and error messages wired with `aria-describedby`, a star rating built from real radio
buttons, native `<dialog>` for modals (focus handling for free), charts with a text table
alternative, and `prefers-reduced-motion` support. Playwright runs axe-core on every public
page in both themes. Its first run found real contrast failures (white text on the orange
buttons was 2.7:1), which I fixed by changing colour tokens.

**Performance:** routes are lazy-loaded; Leaflet and Recharts load only on the pages that
use them; photos use `srcset` and `loading="lazy"`; fonts are self-hosted.

**Dark mode:** a class on `<html>`, set by a tiny inline script before React loads (no flash
of the wrong theme), remembered in localStorage. One bug worth telling: Tailwind's `dark:`
variant on the `html` selector itself never matched, because it means "inside `.dark`". I
caught it in a screenshot review and added a test that checks the computed background.

## Testing strategy

- **API (node:test + supertest + mongodb-memory-server):** real Express app, real MongoDB
  in memory, Firebase replaced by an injected fake verifier (`setTokenVerifier`), Open-Meteo
  mocked. Covers validation errors, 401/404 paths, user isolation and business rules.
- **Client (Vitest + Testing Library):** behaviour from the user's point of view: what the
  user sees and can click, not implementation details.
- **Browser (Playwright):** smoke and accessibility tests run in CI. An opt-in test drives
  the full signed-in journey with a throwaway Firebase account, then deletes its data.

## Trade-offs I would revisit at scale

- In-memory weather cache → Redis, so several API instances share it.
- Offset pagination → cursor pagination for very large lists.
- Ratings are denormalised onto trails (`ratingAvg`, `ratingCount`) for fast sorting and
  recomputed on each review change; at high volume this would move to a queue.
- The yearly goal lives in localStorage; a `users` collection would sync it across devices.
- Full-text search uses an escaped, case-insensitive regex, which is fine for 49 trails; a text index
  or Atlas Search would be next.
