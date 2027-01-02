# KVARTAL (city-maps)

Urban analytics: React/Vite site, Supabase (PostgreSQL, Auth, Edge Functions) and a Node.js parser server in `server/`.

| Where to look | What it answers |
| --- | --- |
| [`shared/siteConfig.ts`](shared/siteConfig.ts) | Free or paid mode, contacts, seller, site address |
| [docs/ARCHITECTURE.uk.md](docs/ARCHITECTURE.uk.md) | Code layout, layer rules, where each rule lives |
| [docs/DATABASE-ROLLOUT.uk.md](docs/DATABASE-ROLLOUT.uk.md) | How to release and roll back |
| [docs/CITIES-STATE.uk.md](docs/CITIES-STATE.uk.md) | Which cities are checked, which have problems, what is left to collect |
| [docs/POSTPONED.uk.md](docs/POSTPONED.uk.md) | What was left for later, including switching payments on |

## Development

Node.js 24 or newer.

1. `npm ci` and `npm ci --prefix server`
2. Copy `.env.example` to `.env` and fill in the required names.
3. `npm run dev`

There is no separate test database: a filled-in `.env` points to the live project. Never put a Supabase secret key or a Stripe key in a `VITE_*` variable. The Stripe account is shared with another product: only touch objects tagged `metadata.app = "city-map"`.

## Checks

| Command | What it does |
| --- | --- |
| `npm run check` | lint, unit tests, security tests, types and build; Vercel runs it too |
| `npm run test:e2e` | the built site in a browser with a fictitious backend and the real security headers; `E2E_BROWSER=msedge` or `chrome` uses an installed browser, otherwise run `npx playwright install chromium` once |
| `npm run check:buttons` | presses every button of every page and dialog on the same tested site; about 25 minutes, run by hand while `vite preview --outDir node_modules/.cache/e2e-site --port 4179` is serving it |
| `npm run check:edge` | types, tests and dependency audit of Edge Functions |
| `npm test --prefix server` | parser server |
| `npm run check:secrets` | looks for keys in files; prints paths, never values |
| `npm run check:unused` | unused files, exports and dependencies |
| `npm run extract-keys` | updates the list of translation keys after adding a text |
| `node --test supabase/tests/security-smoke.mjs` | read-only check of the live service after a release |
| `npm run check:db:clean` | restores the database from migrations; needs Docker and a baseline that does not exist yet |

`npm run sync-translations` only shows the difference with the live table; it writes with `-- --apply`.
