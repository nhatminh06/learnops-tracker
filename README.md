# LearnOps — A DevOps Learning OS

A full-stack web application that helps DevOps learners track progress, prove skills through projects, manage certifications, and get rule-based recommendations — all in one place.

Built as a functional personal tool and a portfolio-quality project demonstrating full-stack engineering, DevOps practices, and product thinking.

## Features

### Core

- Dashboard — Progress ring, category and activity charts, deadlines, recent activity, and LearnOps sections below.
- Skills & Roadmap — Skills in categories (Shell, Git, Docker, Networking, AWS, Kubernetes, IaC, CI/CD, etc.) with prerequisites, progress, and status.
- Courses — Providers, phases, progress, links to skills and certifications.
- Certifications — Goals, readiness (derived from linked skills, courses, and projects), exam dates, and path grouping.
- Projects & Labs — Types (lab / mini project / full project), completeness, technologies, links to skills, courses, and certs; optional GitHub fields.
- Recommendations — Priority-sorted rules driven by your data (skills, courses, certs, activity, GitHub, AWS / Kubernetes / Terraform path hints).
- Analytics — Charts for categories, courses, and certification readiness.
- Import / Export — YAML and JSON for “learning as code” workflows.
- Settings — Display name, GitHub username for sync, theme, goals.
- Dark mode — System / light / dark via `next-themes`.
- Responsive layout — Desktop-first, usable on smaller screens.

### LearnOps (dashboard)

Aggregated views (logic in `src/lib/services/`, not in UI):

- AWS certification path — Ordered certs, primary goal, skill coverage by status, next AWS actions, course phase / roadmap snapshot.
- Kubernetes path — KCNA → CKA progression, ten tracked K8s skills (coverage by status), current goal with related courses and projects, next Kubernetes actions.
- Terraform path — Terraform Associate card, InfraLab tracker (Terraform category labs), Terraform skill coverage, next Terraform actions.

### GitHub (no OAuth required)

- Sync public profile and repos by username (optional `GITHUB_TOKEN` for rate limits).
- Suggested repo → project links — Lightweight title / keyword / topic matching with low / medium / high confidence; confirm link only (nothing auto-links).
- Manual “Link to project” from the repo list still works; confirmed links set `githubRepoName`, `githubRepoUrl`, `githubLastUpdatedAt` (and `githubUrl` for compatibility).

### Data model highlights

- InfraLab — Infra exercises (e.g. Terraform or Kubernetes labs): title, category, optional skill and certification, status, progress, notes, optional completion date.
- Certification `pathGroup` — e.g. `aws`, `kubernetes`, `iac` for dashboard queries.
- Join tables — `CertSkill`, `CourseSkill`, `CourseCert`, `ProjectSkill`, `ProjectCourse`, `ProjectCert`.

## Tech stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 + shadcn/ui |
| Charts | Recharts |
| Icons | Lucide React |
| ORM | Prisma 6 (`prisma` / `@prisma/client`, generated client under `src/generated/prisma`) |
| Database | PostgreSQL (local Docker Compose or [Neon](https://neon.tech) on Vercel) |
| Config | `prisma.config.ts` (datasource URL; seed command) |
| Validation | Zod |
| Dates | date-fns |
| YAML | js-yaml |
| CI | GitHub Actions |
| Container | Docker (`Dockerfile`, `docker-compose.yml`) |

## Screenshots

Screenshots are not checked in yet. Run the app locally to see the dashboard and LearnOps sections.

## Getting started

### Prerequisites

- Node.js 20+
- npm 9+
- Docker (recommended) — for local PostgreSQL via Compose

### Install

```bash
git clone <your-repo-url>
cd tracker
npm install
```

`postinstall` runs `prisma generate`.

### Environment

```bash
cp .env.example .env
```

You need two variables for Prisma + Neon compatibility:

| Variable | Purpose |
|----------|---------|
| `DATABASE_URL` | Main app connection (Neon: use the **pooled** serverless string when Neon offers it) |
| `DIRECT_DATABASE_URL` | Unpooled “direct” URL for `prisma migrate` / `prisma migrate deploy` (Neon: non-pooler host). For local Docker, set both to the same URL. |

Local defaults are in `.env.example` (`learnops` / `learnops` on `localhost:5432`).

### Database: start Postgres, migrate, seed

```bash
docker compose up -d postgres
# wait until healthy, then:
npx prisma migrate deploy
npm run db:seed
```

Day-to-day schema changes (creates a migration from your edited `schema.prisma`):

```bash
npm run db:migrate
# shorthand: npx prisma migrate dev
```

The seed (`prisma/seed.ts`, definitions in `prisma/seed-data.ts`) loads the roadmap: categories, skills, certifications (including AWS, Kubernetes, Terraform paths), courses, sample projects, InfraLab rows, and links. Progress and readiness start at 0 with not_started / planned statuses so you track from scratch.

Full reset (drop schema data, reapply migrations, seed — **destructive**):

```bash
npm run db:reset
```

Same as `npx prisma migrate reset`. Alternatively: `./scripts/db-reset.sh`.

Other scripts

| Script | Purpose |
|--------|---------|
| `npm run db:generate` | `prisma generate` |
| `npm run db:migrate` | `prisma migrate dev` (local migration authoring) |
| `npm run db:deploy` | `prisma migrate deploy` (CI / production) |
| `npm run db:seed` | Run seed only |
| `npm run db:push` | Push schema without a new migration (quick local experiments; prefer migrations for shared branches) |
| `npm run db:studio` | Open Prisma Studio |
| `npm run vercel-build` | `prisma migrate deploy` then `next build` (used by `vercel.json`) |

### Development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the dashboard (route group `(dashboard)`; home is `/`).

### Docker

Postgres only (Compose):

```bash
docker compose up -d postgres
```

Full stack (app + Postgres; run migrations from your machine first, or against the exposed port):

```bash
docker compose up --build
```

## Deploying to Vercel and Neon

Prisma ships **one** generated client per `datasource` provider. This repo targets **PostgreSQL everywhere** (local Docker and Neon). Older SQLite migrations were replaced by a single baseline migration (`20260412190000_postgres_baseline`); if you still have a local `prisma/dev.db`, it is no longer used by the app.

### Prisma commands (when to run what)

| Command | When |
|---------|------|
| `npx prisma generate` | After dependency install / schema change (also runs in `postinstall`) |
| `npm run db:migrate` (`prisma migrate dev`) | While developing: apply pending migrations and create new ones from schema edits |
| `npm run db:deploy` (`prisma migrate deploy`) | CI and production: apply **existing** migration files only (no prompts) |
| `npm run db:seed` | Optional: after first deploy or reset, load demo roadmap data (safe to re-run only after reset or empty tables; it deletes seed-owned rows at the start of the script) |

**Creating a new migration before deployment:** edit `prisma/schema.prisma`, then locally:

```bash
docker compose up -d postgres   # if not already running
npm run db:migrate              # name the migration; commit the new folder under prisma/migrations/
```

### Vercel environment variables

Set these in the Vercel project → **Settings** → **Environment Variables** (Production / Preview as you prefer):

| Name | Required | Notes |
|------|----------|--------|
| `DATABASE_URL` | Yes | Neon **pooled** connection string for the runtime (often includes `pooler` / `pgbouncer=true`) |
| `DIRECT_DATABASE_URL` | Yes | Neon **direct** (non-pooled) URL for migrations (`prisma migrate deploy` in `vercel-build`) |
| `GITHUB_TOKEN` | No | Higher GitHub API rate limits |

Neon’s dashboard gives connection strings; use **SSL** (`sslmode=require` is typical in the copied string). Do not commit secrets.

### Deployment checklist (exact order)

1. **Verify locally** — Postgres up, `.env` from `.env.example`, then `npx prisma migrate deploy`, `npm run db:seed`, `npm run dev`, click through the dashboard.
2. **Commit and push** to GitHub (include new migration SQL if you added one).
3. **Create a Neon project** and a database (or branch) for production.
4. **Copy two connection strings** from Neon: pooled → `DATABASE_URL`, direct → `DIRECT_DATABASE_URL`.
5. **Import the repo** in Vercel and link it to GitHub (auto deploys on push).
6. **Add** `DATABASE_URL` and `DIRECT_DATABASE_URL` in Vercel (see table above).
7. **Deploy** — this repo’s `vercel.json` sets **Build Command** to `npm run vercel-build`, which runs `prisma migrate deploy` then `next build` so tables exist before the app serves traffic.
8. **Seed production** (optional, once): from your laptop with production env vars in the shell, run `npm run db:seed`, or use Neon SQL editor / a one-off job — only if you want the demo dataset in prod.

### Common deployment mistakes

- Missing **`DATABASE_URL`** or **`DIRECT_DATABASE_URL`** in Vercel → build or migrate fails.
- Using only a pooled URL for **`migrate deploy`** → flaky migrations; always set **`DIRECT_DATABASE_URL`** to Neon’s direct endpoint.
- **Migrations not committed** → production has an old or empty `prisma/migrations` tree.
- Expecting **`db:seed`** on Vercel builds — it does not run automatically; run seed deliberately if you want demo data.
- Committing **`.env`** — blocked by `.gitignore`; never commit real URLs with passwords.
- **`prisma generate`** — covered by `postinstall`; if you disable postinstall on a host, run `npm run db:generate` before build.

Build locally: `npm run build`. On Vercel: `vercel-build` (migrate + build).

## Project structure

```
├── .env.example              # Local + Neon-style DATABASE_URL / DIRECT_DATABASE_URL
├── .github/workflows/        # CI (lint, tsc, build)
├── data/                     # Sample import YAML/JSON
├── prisma/
│   ├── schema.prisma
│   ├── seed.ts               # Seed orchestration
│   ├── seed-data.ts          # Static defs for seed
│   ├── migrations/
│   └── dev.db                # Legacy SQLite file (unused; gitignored if present)
├── prisma.config.ts          # Prisma CLI datasource URL + seed
├── scripts/
│   └── db-reset.sh
├── src/
│   ├── app/
│   │   ├── (dashboard)/      # Dashboard routes: /, /skills, /courses, …
│   │   └── api/               # export, import, github
│   ├── components/
│   │   ├── dashboard/
│   │   │   └── learnops/    # AWS, Kubernetes, Terraform LearnOps cards
│   │   ├── forms/
│   │   ├── shared/
│   │   └── ui/
│   ├── lib/
│   │   ├── cert-readiness-logic.ts  # Certification readiness (0–100, safe averages)
│   │   ├── db/
│   │   ├── github/           # GitHub API + DB sync
│   │   ├── services/         # Server actions + dashboard/matching services
│   │   ├── scoring/
│   │   ├── recommendations/
│   │   ├── import-export/
│   │   └── validators/
│   ├── generated/prisma/     # Generated client (do not edit)
│   └── types/
├── Dockerfile
├── docker-compose.yml
├── vercel.json               # Build: prisma migrate deploy + next build
└── package.json
```

## Architecture

- App Router — Server components for data-heavy pages; client components for forms, charts, and interactive UI.
- Server Actions — CRUD and mutations in `src/lib/services/*.ts` (files marked `"use server"` where used as actions from the client).
- Service-style modules — Dashboard aggregations (`learnops-aws-dashboard`, `learnops-kubernetes-dashboard`, `learnops-terraform-dashboard`), `github-repo-matching`, `learnops-path-scoring`, and `cert-readiness-logic` keep logic out of React trees.
- Certification readiness — Computed from linked skills, courses, and ProjectCert-linked projects; synced when related entities change.
- Recommendations — Composable checks (prerequisites, courses, certs, paths, GitHub) merged and sorted by priority.
- Progress scoring — Weighted composite (skills, courses, projects, certifications) for the dashboard ring and stats.

## CI/CD

Workflow: `.github/workflows/ci.yml` on push and PR to `main`:

1. `npm ci`
2. Start **PostgreSQL 16** service (`learnops` / `learnops` / DB `learnops`)
3. `npx prisma generate`
4. `npx prisma migrate deploy`
5. `npm run lint`
6. `npx tsc --noEmit`
7. `npm run build`

`DATABASE_URL` and `DIRECT_DATABASE_URL` point at the CI Postgres service on `localhost:5432`.

## Database

- **Local:** Docker Compose Postgres (`docker compose up -d postgres`) and URLs in `.env.example`.
- **Production:** Neon (or any Postgres) with pooled + direct URLs (see [Deploying to Vercel and Neon](#deploying-to-vercel-and-neon)).

Main models: `UserSettings`, `SkillCategory`, `Skill`, `SkillPrereq`, `Course`, `Certification`, `Project`, `InfraLab`, `GitHubProfile`, `GitHubRepo`, `ActivityLog`, plus join tables listed above.

## Future improvements

- [ ] Authentication (e.g. NextAuth / Auth.js with GitHub)
- [ ] Email or push reminders
- [ ] Spaced repetition for skill review
- [ ] Richer or ML-assisted recommendations
- [ ] Team / cohort mode
- [ ] Mobile client
- [ ] Webhooks (e.g. GitHub activity)
- [ ] Study session timer
- [ ] Certificate artifact uploads

## License

MIT
