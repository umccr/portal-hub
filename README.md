# portal-hub

The home page of the CCGCM portal, served at the root of <https://portal.ccgcm.dev> (prod:
`portal.ccgcm.org`). It is the hub of the portal apps: one card per app, and a summary of LIMS
activity ("LIMS at a glance": KPI tiles, charts and tables).

Each portal app is a separate build on the same origin under its own path, e.g. the curation app
at `/curation/` (umccr/portal-curation). An app card is a plain link, so opening an app is a full
page load into that app. Sign-in is shared: every app uses the same Cognito app client, so one
session covers them all.

React 19, Vite, TypeScript, Tailwind 4, React Router, TanStack Query, Amplify (Cognito), Recharts.

## Setup

### Requirements

- Node 24 (`.nvmrc`)
- pnpm through corepack: `corepack enable pnpm` (the version is pinned in `package.json`'s
  `packageManager`)
- AWS CLI and `jq`, for `make start`
- [pre-commit](https://pre-commit.com/), for the git hooks `make install` sets up

### Install and run

```sh
make install   # pnpm install + pre-commit hooks
make start     # http://localhost:3000
```

`make start` sources `start.sh`, which reads the dev portal's Cognito settings from SSM
(`/portal/dev/cognito/*`, frontend account 062700129539, ap-southeast-2), exports them as `VITE_*`
variables and starts Vite on port 3000. The values are never written to a file. You need an AWS
session that can read those parameters, for example:

```sh
aws sso login --profile umccr-frontend-prod-admin
export AWS_PROFILE=umccr-frontend-prod-admin
make start
```

The dev server must stay on port 3000: `http://localhost:3000` is the local sign-in redirect
registered on the Cognito app client.

### Checks

```sh
pnpm lint
pnpm format:check
pnpm type-check
pnpm test
pnpm build      # outputs build/
make check      # lint, format, audit, pre-commit hooks
```

## Runtime config (`env.js`)

`index.html` loads `/env.js` before the app. Deployed, the portal's env config Lambda writes it as
`window.config = {...}`, per environment, so one build is promoted from dev to prod unchanged.
`public/env.js` is a local placeholder (`window.config = {};`) and is never uploaded.

`src/utils/env.ts` merges `window.config` over the build-time `VITE_*` values **per key**, so
locally the variables from `start.sh` apply, and a partial `env.js` cannot revert other keys.

| Key                           | Meaning                                                                                                       |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `VITE_REGION`                 | AWS region of the user pool                                                                                   |
| `VITE_COG_USER_POOL_ID`       | Cognito user pool                                                                                             |
| `VITE_COG_APP_CLIENT_ID`      | The public app client shared by every portal app                                                              |
| `VITE_OAUTH_DOMAIN`           | Cognito domain **prefix**, e.g. `ccgcm-auth-dev` (the app adds `.auth.<region>.amazoncognito.com`)            |
| `VITE_COG_IDENTITY_PROVIDERS` | Providers to offer: a JSON array in `env.js` (`["AAFTest"]`), a comma-separated string locally; may be absent |

API URL keys (`VITE_METADATA_URL` and the like) may also be present; this app does not use them
yet. `VITE_OAUTH_REDIRECT_IN`/`_OUT` are ignored (see below).

## Sign-in

The sign-in page shows one button per provider in `VITE_COG_IDENTITY_PROVIDERS` (today `AAFTest`,
"Sign in with AAF (test)"), each going straight to that provider. With none configured it shows
one "Sign in" button that opens Cognito's own chooser. `Google`, once added to the pool and the
client, needs no code change.

The OAuth redirect (sign-in and sign-out) is `window.location.origin`, e.g.
`https://portal.ccgcm.dev`, with no trailing slash: Cognito matches redirect URLs exactly, and
that is the form registered on the client. See `src/app/oauth-redirect.ts`.

## LIMS stats: mock data

**The LIMS numbers are synthetic.** They are generated in the browser from a fixed seed
(`src/features/lims-stats/api/mock/`), with obviously fake identifiers (`L99…`, `SBJ9…`, `MOCK-…`)
and invented project names; the page labels them "Mock data". No real LIMS or warehouse data is
read, copied or queried. Column names follow orcavault's dbt model `mart/centre/lims.sql`.

All data access goes through `getLimsStats()` in `src/features/lims-stats/api/get-lims-stats.ts`,
read by the `useLimsStats()` query hook. Connecting the warehouse API means replacing that one
function; the components only depend on the `LimsStats` type. There is deliberately no MSW or
service worker: one registered by this root app would intercept requests from every portal app on
the origin.

## Adding an app card

Add an entry to `src/features/overview/data/portal-apps.ts`:

```ts
{ id: 'curation', name: 'Curation', description: '…', href: '/curation/', icon: ClipboardList }
```

`href` is the app's path on this origin, with its trailing slash. The app itself is deployed
separately, and its path must be registered on the Cognito client if it signs in on its own.

## Deployment

Deployment is owned by [umccr/frontend-unimelb](https://github.com/umccr/frontend-unimelb), not by
this repository. A push to `main` runs its `PortalHubApp` CodePipeline, which runs
`corepack install`, `pnpm install --frozen-lockfile` and `pnpm build`, then syncs the contents of
`build/` to the portal site's root. There is deliberately no deploy target here.

The app is served from `/` (Vite `base`); the router reads it back from `import.meta.env.BASE_URL`.

## Licence

MIT, see [LICENSE](LICENSE).
