# Safar project audit

Audit date: 2026-12-11

## Summary

Safar is a small, static, client-rendered Vite application. It is not a React or TypeScript project. Its hash-based routes and Vite `dist` output are suitable for a Vercel static deployment. The production build and artifact smoke tests pass. A live backend, GitHub remote, Vercel project, and browser automation environment were not available for this audit.

**Assessment: READY WITH MINOR WARNINGS.** The static frontend can be deployed after connecting a Git repository. Backend mode must not be enabled until a compatible API is deployed and configured.

## Detected stack

| Area | Finding |
| --- | --- |
| Framework/build tool | Vite 6.4.6, serving a vanilla JavaScript single-page application |
| Languages | JavaScript ES modules and CSS; no TypeScript, JSX, or server-side rendering |
| Package manager | npm; `package-lock.json` uses lockfile version 3 |
| Local versions | Node.js 26.15.0 and npm 11.21.3; the production build succeeds on this machine |
| Runtime libraries | No production npm dependencies |
| UI/CSS | Custom HTML templates and CSS in `style.css` and `polish.css`; no UI library or CSS framework |
| Routing | Hash routes (`#page=cars`, `#page=login`, etc.) handled in `app.js` |
| Data | Sample vehicles in `src/data/cars.js`; demo trips and demo roles in `src/data/` |
| API | Central runtime configuration and request client in `src/config/runtime.js` and `src/services/apiClient.js` |
| Database | None in the frontend; persistence is local browser storage in seed mode |
| Deployment config | No Vercel project settings or repository remote were present during audit |

## Original findings and fixes

- Several backend service modules were present but the login, registration, profile, booking, and cancellation form paths were writing directly to browser storage. They now call the matching service in backend mode.
- Seed mode now defaults on and is selected with `VITE_ENABLE_SEED_DATA`. Backend mode uses `VITE_API_BASE_URL`, displays empty states instead of sample vehicle/trip/payment records, and shows API failures without replacing them with fake data.
- API URLs and timeouts are centralized. The client supports JSON, text, `FormData`, `Blob`, bearer headers, credentialed requests, caller cancellation, timeouts, and normalized HTTP/network errors.
- Seed-mode passwords are stored as PBKDF2-derived hashes rather than plain text. Existing demo accounts with a legacy plain password are migrated after a successful sign-in. Backend bearer tokens stay in memory; for persistence across reloads, use a secure HttpOnly cookie session or add a backend refresh-token flow.
- Backend-provided vehicle text is escaped before rendering, and image URLs are restricted to HTTPS or the same origin. Failed car images use the local `public/safar-journey.svg` fallback.
- An initial loading state, API error banner, empty lists, hash-route 404 page, and driver backend empty states are present.
- `.env.example`, `.gitignore`, deployment instructions, an audit report, and production artifact tests were added.
- A Vercel rewrite config was not added. Every in-app route is a URL fragment, which the browser does not send to the server; the static `index.html` is served on refresh. If routes change to path-based URLs later, configure an SPA rewrite as described in Vercel’s [Vite guide](https://vercel.com/docs/frameworks/frontend/vite).

## Routes found

The app renders home, car listing, car details, login (customer/admin/driver), registration, forgotten-password, customer dashboard, bookings, booking form, booking confirmation, profile, favourites, payment history, driver dashboard/trips/earnings, policy pages, and a custom 404 view. App navigation uses hashes, so direct links use the site root plus a fragment.

## Dependencies and security

- `npm.cmd ls --depth=0` reports Vite 6.4.6 as the only direct dependency.
- `npm.cmd audit --json` completed with **0 reported vulnerabilities** across 64 installed packages (including optional packages).
- No dependency upgrade was justified by the audit. There is no TypeScript compiler, linter, test framework, server, or database dependency in the original project.
- `VITE_*` values are public build-time values. Do not place passwords, private API keys, database credentials, or signing secrets in them.
- Seed mode is a browser demo, not a trusted authentication system. Users can modify local data and passwords can be guessed offline from their derived hashes. Use backend mode for real users and authorization.
- The API client includes cookies. A credentialed cross-origin backend must allow the deployed frontend origin explicitly and must not combine credentialed requests with `Access-Control-Allow-Origin: *`.

## Backend contract and remaining limitations

The frontend expects `/vehicles`, `/bookings`, `/auth/login`, `/auth/admin/login`, `/auth/driver/login`, `/auth/register`, `/auth/logout`, `/auth/password-reset`, `/me`, `/me/favourites`, and `/me/payments` below `VITE_API_BASE_URL`. See [deployment.md](deployment.md) for methods and response expectations.

No backend was available, so API payload compatibility, CORS, cookie security, authorization policies, database persistence, payment processing, and live account/session expiry could not be verified. Driver trip/earnings API integration is not implemented yet; those pages show empty states in backend mode. `VITE_API_BASE_URL` should be configured only after the backend implements the documented contract.

## Verification performed

- `npm.cmd audit --json`: passed, 0 vulnerabilities.
- `npm.cmd run build`: passed.
- `npm.cmd test`: production HTML, generated JS/CSS references, local hero asset, and seed password hashing smoke tests.
- Production preview route checks and visual browser/responsive checks were not performed. Browser automation tools were not available; the tests do not claim to verify every interaction or viewport.

## Repository/deployment status

This folder had no `.git` directory or GitHub remote during the audit. A safe `.gitignore` is in place, but repository creation, a GitHub push, Vercel account connection, environment-variable entry, and an actual deployment still require the owner’s GitHub/Vercel accounts. Follow [deployment.md](deployment.md) to complete those steps.
