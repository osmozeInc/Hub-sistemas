# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

"SEV Hub" — a personal hub for managing client website projects (status, domains, dossier of credentials/info, infrastructure, SEO/Lighthouse health, GA4 analytics, reminders, reference resources). All real code lives in `sev-workspace/`:

- `sev-workspace/backend/` — Laravel 13 (PHP 8.4) JSON API, Sanctum token auth, PostgreSQL.
- `sev-workspace/frontend/` — React 19 + Vite SPA, Tailwind v4 (via `@tailwindcss/postcss`), `lucide-react` icons. Plain JS (no TypeScript).

The root-level `dist/`, `.firebase/` and `backup_*.sql` are leftovers/artifacts, not sources. Code comments, UI strings and API error messages are in Brazilian Portuguese — keep that convention.

## Commands

Local stack (Postgres on host port **5440**, backend on 8000, frontend on 5173):

```sh
cd sev-workspace && docker compose up -d
```

Backend (`sev-workspace/backend`):

**Database warning:** `backend/.env` points at a remote Supabase Postgres, not the compose `db` service. `php artisan migrate`, on the host or through `docker compose exec backend`, changes that remote database (probably production). Ask before running migrations or seeders. Tests are safe: `phpunit.xml` forces in-memory SQLite, unless config is cached (`bootstrap/cache/config.php`).

```sh
composer setup                      # install, .env, key, migrate, build assets
php artisan migrate
php artisan db:seed --class=WorkspaceSeeder
composer test                       # = php artisan test (sqlite :memory: per phpunit.xml)
php artisan test --filter=TestName  # single test
vendor/bin/pint                     # PHP formatter
```

Frontend (`sev-workspace/frontend`):

```sh
npm run dev
npm run build
npm run lint     # oxlint
```

There are no meaningful tests yet (only Laravel's example tests).

## Architecture

### Backend
- **One controller does everything**: `app/Http/Controllers/Api/WorkspaceController.php`. All routes are under `/api/workspace/*` (`routes/api.php`). `/login` and `/public/{token}` are public; everything else requires `auth:sanctum`.
- **Roles**: `users.role` is `admin` or a read-only role. Every mutating action must call `$this->ensureAdmin($request)`. `bootstrap()` masks dossier/infrastructure entries with `is_secret` (`value` → `••••••••`, `masked: true`) for non-admins — any new endpoint returning project data must apply the same masking.
- **`GET /bootstrap`** returns everything the SPA needs in one call: projects, reminders and resources, plus users and leads for admins only (an empty list for viewers). The frontend loads its state from it, not from per-entity endpoints.
- **Leads** (`Lead` model, `/leads` routes) are admin-only, reads included. `projects.lead_id` is a nullable FK with `nullOnDelete`; `upsertProject` validates it with `sometimes` so partial PATCHes keep working. `Lead::booted()` sets `last_contact_at` to now when the stage changes to `contato` or `proposta` and no date was sent.
- **Timezone:** `APP_TIMEZONE` defaults to `America/Fortaleza` and Postgres columns are `timestamp` without a zone. ISO/UTC strings sent by the client must be converted before storing (see the `Lead::lastContactAt()` mutator), or they are saved 3 hours off.
- **Project model** uses a **string primary key** (slug + random suffix) and stores most data as JSON columns (`domain`, `dossier`, `routes`, `infrastructure`, `palette`, `health`, `analytics_summary`, `tags`). Schema changes inside those blobs need no migration, but the defaults in `storeProject()` and the frontend's `EMPTY_PROJECT_TEMPLATE`/`normalizeProject` must stay in sync.
- The API accepts both snake_case and camelCase for some fields (`statusText`/`status_text`, `analyticsSummary`/`analytics_summary`); `upsertProject` maps them.
- **Client share link**: `generateShareToken` stores the token in `domain.share_token`. `publicClientView` finds the project by it and strips secret/internal dossier items (by `is_secret` and keyword filters on category/label, e.g. "senha", "ssh", "ga4") before returning a reduced payload.
- **Services**:
  - `ProjectAuditService` — scrapes the live domain for GA4/GTM tags, robots.txt, sitemap, and calls PageSpeed (`PAGESPEED_API_KEY`); writes into `health`. Respects `health.skipLighthouse` (legacy `skipSeo`).
  - `Ga4Service` — GA4 Data API (`google/analytics-data`) for the last 30 days, including WhatsApp-click and custom engagement events; writes `analytics_summary`. Credentials from `GA4_CREDENTIALS_JSON` or the file at `GA4_CREDENTIALS_PATH` (default `storage/app/google-service-account.json`).
- API errors are always rendered as JSON for `api/*` (`bootstrap/app.php`).

### Frontend
- Most of the app is **one file**: `src/App.jsx` (~5k lines), with the login screen, `PublicClientPortal`, the main `ProjectWorkspaceHub` component, modals and helpers. Search by component or function name. Put new modules in `src/components/` (e.g. `LeadsModule.jsx`) instead of growing `App.jsx`.
- `API_BASE` and `apiFetch` live in `src/lib/api.js`. `API_BASE` is `import.meta.env.VITE_API_URL + 'api/workspace'`, so `VITE_API_URL` must end with `/`. `.env` points to `localhost:8000` and `.env.production` to the Cloud Run backend.
- `apiFetch` adds the Bearer token from `localStorage.sev_auth_token`; a 401 clears auth. If the URL has `?client_token=…`, the app renders the public client portal instead of the workspace.
- **Mobile permissions:** `canEdit = isAdmin && (!isMobile || allowMobileEdit)` locks editing on screens under 1024px until the admin unlocks it. Leads are the exception: admins can always create and edit them and change their stage on mobile; deleting still requires `canEdit`. On mobile, admins open on the Leads tab.
- UI preferences (custom categories/stages, sort, manual project order) live only in `localStorage` (`sev_*` keys), not the backend.

### Deployment
- Frontend: GitHub Actions (`.github/workflows/`) build `sev-workspace/frontend` and deploy to Firebase Hosting on push to `main` (preview channels on PRs).
- Backend: `backend/Dockerfile` (PHP 8.4 CLI, `php artisan serve` on `$PORT`) deployed to Google Cloud Run.

### Note on `backend/CLAUDE.md` / `AGENTS.md`
These are the Laravel Boost bootstrap stub (they ask to install `laravel/boost`). Boost is not installed; don't install it unless the user asks.
