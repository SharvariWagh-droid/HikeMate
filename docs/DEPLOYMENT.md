# Deploying HikeMate

HikeMate deploys as three pieces, all with free tiers:

| Piece    | Service                 | What it runs                       |
| -------- | ----------------------- | ---------------------------------- |
| Database | MongoDB Atlas (M0 free) | `hikemate` database                |
| API      | Render (or Railway)     | `server/` as a Node web service    |
| Client   | Netlify or Vercel       | the static build of `client/`      |
| Sign-in  | Firebase Authentication | Google and email/password accounts |

The repository contains the config for each: `render.yaml` (API blueprint),
`client/public/_redirects` (Netlify) and `client/vercel.json` (Vercel). Both of the client
files send every URL to `index.html` so deep links such as `/trails/lohagad` work on
refresh.

> Status: the production build, the API in `NODE_ENV=production`, and Atlas plus Firebase
> have all been run and tested from a local machine. The hosted Render and Netlify/Vercel
> steps below are prepared but were not run as part of this project, because they need the
> owner's accounts.

## 1. MongoDB Atlas

1. Create a free M0 cluster at <https://cloud.mongodb.com>.
2. **Database Access:** add a user with a long random password and the role "Read and write
   to any database" (or scope it to `hikemate`).
3. **Network Access:** allow `0.0.0.0/0`. Render's free tier has no fixed outgoing IP; the
   strong password and TLS protect the cluster.
4. **Connect → Drivers** gives a URI. Add the database name:
   `mongodb+srv://USER:PASSWORD@CLUSTER.mongodb.net/hikemate?retryWrites=true&w=majority`
5. Load the trails once, from your machine:

   ```bash
   # in server/.env set MONGODB_URI to the Atlas URI, then:
   npm run seed -w server
   ```

   Seeding is idempotent: running it again updates trails and never duplicates them.

## 2. Firebase

1. In the Firebase console, create a project and add a **web app**.
2. **Authentication → Sign-in method:** enable Google and Email/Password.
3. **Project settings → Service accounts → Generate new private key.** This JSON file is a
   secret: never commit it. The API needs three fields from it (see below).
4. **Authentication → Settings → Authorized domains:** add your client domain (for example
   `hikemate.netlify.app`), or Google sign-in will be refused there.

## 3. API on Render

1. Render dashboard → **New → Blueprint**, and select this repository. Render reads
   `render.yaml` and creates the `hikemate-api` web service (root `server/`, health check
   `/api/health`).
2. Fill in the secret variables it asks for:

   | Variable                | Value                                                                        |
   | ----------------------- | ---------------------------------------------------------------------------- |
   | `MONGODB_URI`           | the Atlas URI from step 1                                                    |
   | `CLIENT_ORIGIN`         | the client URL, e.g. `https://hikemate.netlify.app` (comma-separate several) |
   | `FIREBASE_PROJECT_ID`   | `project_id` from the service-account JSON                                   |
   | `FIREBASE_CLIENT_EMAIL` | `client_email` from the JSON                                                 |
   | `FIREBASE_PRIVATE_KEY`  | `private_key` from the JSON, pasted as is (with its `\n` sequences)          |

3. Deploy, then open `https://<your-api>.onrender.com/api/health`. It should answer
   `{"status":"ok","database":"connected",...}`, and `/api/docs` shows the API reference.

Free Render services sleep after about 15 minutes without traffic, and the first request
then takes up to a minute. Open the health URL a minute before a demo.

**Railway instead:** create a service from the repo with root directory `server`, start
command `npm start`, and the same variables.

## 4. Client on Netlify or Vercel

Settings for either:

| Setting           | Value                                 |
| ----------------- | ------------------------------------- |
| Base directory    | `client`                              |
| Build command     | `npm run build`                       |
| Publish directory | `dist` (Netlify; Vercel detects Vite) |

The client imports forecast scoring from `shared/`, so on Vercel turn on **Root Directory →
Include files outside the root directory in the Build Step**.

Open-Meteo's free tier limits requests per IP address, and free hosts such as Render share
IP addresses between many apps. When the API is refused, the browser fetches the forecast
from Open-Meteo itself (see `client/src/lib/weather.js`).

Environment variables (Vite embeds them at build time, so redeploy after changing them):

| Variable                    | Value                                                 |
| --------------------------- | ----------------------------------------------------- |
| `VITE_API_URL`              | the API URL, e.g. `https://hikemate-api.onrender.com` |
| `VITE_FIREBASE_API_KEY`     | from the Firebase web app config                      |
| `VITE_FIREBASE_AUTH_DOMAIN` | from the Firebase web app config                      |
| `VITE_FIREBASE_PROJECT_ID`  | from the Firebase web app config                      |
| `VITE_FIREBASE_APP_ID`      | from the Firebase web app config                      |

The Firebase web values are public identifiers, not secrets.

## 5. After deploying: checklist

- [ ] `/api/health` reports `database: connected`.
- [ ] The landing page lists featured trails (the client reaches the API: if not, check
      `VITE_API_URL` and that `CLIENT_ORIGIN` matches the client URL exactly, with no
      trailing slash).
- [ ] A trail page shows the forecast.
- [ ] Sign in with Google works (if not, add the domain to Firebase's authorized domains).
- [ ] Log a hike, see it on the dashboard, then delete it.
- [ ] Refresh on `/trails/lohagad`: the page loads (SPA fallback works).

## Keeping secrets safe

- `server/.env`, `client/.env.local` and service-account JSON files are git-ignored.
- If a secret was ever shared (for example in a chat or a screenshot), rotate it. Generate a
  new Firebase service-account key and delete the old one, and change the Atlas database
  user's password, then update the hosting variables.
