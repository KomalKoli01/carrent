# Safar deployment guide

This guide deploys the existing Vite frontend to Vercel. The app is a static, client-rendered JavaScript application; it does not include a backend or database.

## 1. Project overview

Safar is a vehicle-rental demo frontend with car search, vehicle details, customer/admin/driver sign-in screens, bookings, profiles, favourites, payment-history views, policy pages, and a custom 404 view. App navigation uses URL fragments such as `/#page=cars`.

## 2. Technology stack and versions

- Vite 6.4.6
- Vanilla JavaScript ES modules and custom CSS
- Node.js 26.15.0 and npm 11.21.3 were used for the local audit and build
- npm `package-lock.json` lockfile version 3
- No runtime npm dependencies, React, TypeScript, Tailwind, server, or database
- Sample vehicles and driver trips are in `src/data/`; API logic is in `src/services/`

## 3. System requirements

Use Node.js 20 or newer with npm. The local workspace built with Node 26.15.0. Vercel’s supported Node majors can change; choose a current supported version in Project Settings and see [Vercel’s Node.js version guide](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions).

## 4. Project folder structure

```text
app.js                       Hash routing and page rendering
index.html                   Static app shell and intro screen
style.css, polish.css        Custom responsive styling
intro.js                     Welcome-screen dismissal and timing
public/safar-journey.svg     Local home hero car illustration
src/config/runtime.js        Seed toggle, API base URL, endpoints, timeout
src/data/                    Vehicle, driver-trip, and demo-account fixtures
src/services/                API client and seed/backend service adapters
tests/                       Built-artifact and seed-auth smoke tests
dist/                        Generated production output (not committed)
.env.example                 Safe starter environment-variable file
project-audit.md              Findings and verification limits
deployment.md                 This deployment guide
```

## 5. Install dependencies

Open PowerShell in the project directory:

```powershell
npm.cmd ci
```

`npm.cmd` avoids PowerShell execution-policy issues that can prevent `npm.ps1` from running. In shells where `npm` works normally, `npm ci` is equivalent.

## 6. Local development

```powershell
npm.cmd run dev
```

Open the exact URL Vite prints. If the port is already taken and Vite prints `5174`, use that port. To insist on port 5173 and a predictable loopback URL:

```powershell
npm.cmd run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

Then open `http://127.0.0.1:5173/`. The `localhost` hostname can resolve to a different local service on some machines.

## 7. Environment variables

Copy the example file for local development:

```powershell
Copy-Item .env.example .env.local
```

Edit `.env.local` as needed. Vite loads these variables at build time. Every `VITE_*` value is bundled into code sent to browsers, so it must be safe for public viewing. Never add secrets, database passwords, private API keys, or signing keys.

## 8. Enable or disable seed data

Seed mode defaults to enabled. Set:

```dotenv
VITE_ENABLE_SEED_DATA=true
```

Seed mode loads sample cars and demo driver assignments. Local bookings and favourites are stored in that browser. Seed authentication is only a UI demo and is not trusted identity verification.

For backend mode, set:

```dotenv
VITE_ENABLE_SEED_DATA=false
VITE_API_BASE_URL=https://api.example.com/api
```

The flag is case-insensitive for `false`. In backend mode, the UI uses API data and does not fall back to sample cars/bookings/trips when the API returns empty data or fails. Changing either variable requires a new build or deployment.

## 9. Backend API configuration

`src/config/runtime.js` centralizes endpoint paths and the request timeout. The current frontend contract is:

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/vehicles` | List cars; return an array or `{ "data": [] }` |
| `GET` | `/vehicles/:id` | Read one car |
| `POST` | `/auth/login` | Customer sign-in; return `{ "user": ..., "accessToken": ... }` or `{ "data": { ... } }` |
| `POST` | `/auth/admin/login` | Admin sign-in |
| `POST` | `/auth/driver/login` | Driver sign-in |
| `POST` | `/auth/register` | Create a customer account |
| `POST` | `/auth/logout` | End the backend session |
| `POST` | `/auth/password-reset` | Request a password reset by email |
| `GET`, `PATCH` | `/me` | Read or update the current profile |
| `GET`, `POST`, `DELETE` | `/me/favourites`, `/me/favourites/:vehicleId` | Read, add, or remove favourites |
| `GET`, `POST` | `/bookings` | List or create bookings |
| `DELETE` | `/bookings/:id` | Cancel a booking |
| `GET` | `/me/payments` | List payment records |

The API client sends JSON, passes through `FormData`/`Blob`, adds an in-memory bearer token when provided, includes cookies, applies a timeout, and reports HTTP, timeout, unauthorized, and network/CORS failures. Backend responses should use the documented shape or update the service normalizers in `src/services/`.

For authentication that survives page refresh, prefer a backend-managed `Secure`, `HttpOnly`, `SameSite` cookie and have `GET /me` restore the session. Bearer tokens returned only in JSON are kept in memory and are cleared on refresh; this avoids storing them in browser storage.

For credentialed cross-origin API calls, configure CORS to allow the exact Vercel production and preview origins, allow credentials and the required headers/methods, and do not use `Access-Control-Allow-Origin: *` together with credentials.

Driver trips/earnings do not have a backend service yet; those views show empty states in backend mode. Payment history is read from `/me/payments` in backend mode.

## 10. Production build

```powershell
npm.cmd run build
```

Vite writes the deployable static website to `dist/`. Do not edit generated bundle files in `dist`; change the source files and rebuild.

## 11. Create or sign in to Vercel

1. Go to [vercel.com](https://vercel.com/) and sign in or create an account.
2. Confirm your email and complete any account setup Vercel requests.
3. No Vercel account was connected during this workspace audit.

## 12. Create a GitHub repository

1. Sign in to [GitHub](https://github.com/).
2. Choose **New repository**.
3. Enter a repository name such as `safar-vehicle-rental`.
4. Choose private or public.
5. Since this project already exists locally, leave “Add a README”, `.gitignore`, and license unchecked to avoid an initial merge conflict.
6. Create the repository and keep its HTTPS remote URL available for the next section.

## 13. Initialize Git and push the project

This workspace did not contain a Git repository at audit time. In PowerShell from the project directory, initialize one and commit the source:

```powershell
git init -b main
git add .
git status
git commit -m "Prepare Safar frontend for deployment"
git remote add origin https://github.com/YOUR-USER/safar-vehicle-rental.git
git push -u origin main
```

Replace the remote URL with your own repository URL. Review `git status` before committing. `.gitignore` excludes `.env*` except `.env.example`, `node_modules`, `dist`, and `.vercel`; never force-add a real `.env` file.

## 14. Connect GitHub to Vercel

1. In Vercel, choose **Add New → Project**.
2. Connect GitHub if prompted and grant access to the new repository.
3. Select the Safar repository and choose **Import**.

## 15. Vercel project settings

Use the repository root as the Root Directory. Vercel should detect Vite. The expected build settings are:

- Framework preset: Vite
- Build command: `npm run build`
- Output directory: `dist`
- Install command: `npm install` (or leave Vercel’s lockfile-based automatic detection enabled)
- Node.js: use a current version supported in Vercel Project Settings

No `vercel.json` is needed for the current hash-based routing. The URL fragment is handled entirely in the browser, so refreshing `/#page=cars` requests `/` from Vercel. If the app is changed to path-based routes, add an SPA rewrite as shown in [Vercel’s Vite SPA guide](https://vercel.com/docs/frameworks/frontend/vite).

## 16. Configure production environment variables

In Vercel, open the project’s **Settings → Environment Variables**. Add the variables for Production (and Preview if desired):

```text
VITE_ENABLE_SEED_DATA=false
VITE_API_BASE_URL=https://YOUR-API-HOST/api
VITE_API_TIMEOUT_MS=12000
```

Only set seed mode to `false` when the backend is reachable and implements the API contract above. If you want a public demo before the backend is deployed, set seed mode to `true` and label the site as a demo. These are public frontend configuration values, not secrets.

## 17. Deploy the project

Choose **Deploy** in Vercel. Vercel clones the GitHub repository, installs from `package-lock.json`, runs the build, and serves the contents of `dist/`. The first deployment is usually a Preview until the connected production branch is selected.

## 18. Test the deployed application

1. Open the deployment URL and verify the welcome screen, home hero, local SVG car illustration, navigation, and footer.
2. Test car listing, search, filters, detail pages, registration/sign-in, booking form, profile, favourites, payment history, driver pages, policies, and unknown hash routes.
3. Reload a URL such as `https://YOUR-PROJECT.vercel.app/#page=cars`; the `cars` hash route should render after refresh.
4. Check the browser console and Network panel for failed API calls, image requests, and CORS errors.
5. Test a narrow mobile viewport and a desktop viewport.
6. Confirm backend mode displays an API error or an empty state when the backend is unavailable; it must not show sample records.

The checked-in tests currently cover production artifact generation, the local hero asset, intro markup, and seed password hashing. They do not replace browser interaction testing.

## 19. Configure a custom domain

1. In Vercel, open the project’s **Settings → Domains**.
2. Add the domain you own.
3. Copy the DNS records Vercel displays into your registrar’s DNS panel.
4. Wait for DNS and certificate validation to complete.
5. Re-test the site and update backend CORS allowlists to include the custom domain.

## 20. Troubleshooting

- **Vercel says output directory is missing:** confirm the Build Command is `npm run build` and Output Directory is `dist`.
- **A static car image is missing:** confirm `public/safar-journey.svg` is committed; Vite copies it to the output root.
- **A page shows sample data unexpectedly:** check the deployment’s `VITE_ENABLE_SEED_DATA` value and redeploy after changing it.
- **Backend calls say URL is not configured:** set `VITE_API_BASE_URL`, then redeploy.
- **Backend requests fail in the browser:** verify API availability, endpoint paths, HTTPS, cookies, CORS origin/credentials, and response shape.
- **A customer cannot stay signed in after refresh:** use a backend-managed HttpOnly cookie session or implement a refresh endpoint; the frontend intentionally does not persist bearer tokens.
- **Local `npm` is blocked in PowerShell:** use `npm.cmd` as shown above.
- **Local port is busy:** use the port printed by Vite or run the explicit `127.0.0.1` command from section 6.

## 21. Update the project after deployment

Edit source files in the project root, run the local checks, then inspect the changes:

```powershell
npm.cmd test
git status
```

Because `npm test` runs the production build before its tests, it verifies the static output as well.

## 22. Commit and redeploy changes

For normal updates to the production branch:

```powershell
git add .
git commit -m "Update frontend functionality"
git push origin main
```

Vercel automatically builds and deploys commits pushed to the connected production branch. Push other branches to create Preview deployments, then merge the reviewed change into `main` when ready.

## 23. Integrate a future backend

1. Implement the endpoint methods and response shapes from section 9.
2. Configure secure cookie or token refresh behavior and CORS for Vercel origins.
3. Set `VITE_ENABLE_SEED_DATA=false` and `VITE_API_BASE_URL` in local `.env.local` and Vercel’s Production/Preview environments.
4. Run `npm.cmd test`, `npm.cmd run dev`, and `npm.cmd run build`.
5. Test empty responses, unauthorized responses, timeouts, and backend outages.
6. Deploy a Preview first; check API requests in the browser Network panel before promoting to Production.

Never put database credentials or private signing keys into Vite variables. Secrets belong in backend/server environment variables.

## 24. Roll back a deployment

In Vercel, open **Deployments**, choose the last known-good deployment, and use **Promote to Production** or the rollback action shown for that project. If the issue is in Git, revert the commit and push the revert; Vercel will create a new deployment from that commit.

## 25. Production maintenance checklist

- Keep Node.js on a supported Vercel major and run `npm audit` periodically.
- Run `npm ci` and `npm test` before important releases.
- Keep `.env` files and secrets out of GitHub.
- Review Vercel build logs and browser console after deployments.
- Test a Preview deployment before production changes.
- Verify backend availability, CORS allowlists, auth cookies, and endpoint compatibility.
- Do not present seed data or sample payments as live availability or real financial transactions.
- Keep a known-good Vercel deployment available for rollback.
