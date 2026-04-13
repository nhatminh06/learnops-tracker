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
| Database | SQLite locally (`file:./prisma/dev.db`); schema is portable for PostgreSQL (e.g. Neon) in production |
| Local DB driver | `better-sqlite3` + `@prisma/adapter-better-sqlite3` |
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

Set `DATABASE_URL`. For local SQLite the default in `.env.example` is:

`DATABASE_URL="file:./prisma/dev.db"`

That creates or uses `prisma/dev.db` (path is relative to the project root when you run CLI commands from the repo root).

### Database migrations and seed

```bash
npx prisma migrate dev
npm run db:seed
```

The seed (`prisma/seed.ts`, definitions in `prisma/seed-data.ts`) loads the roadmap: categories, skills, certifications (including AWS, Kubernetes, Terraform paths), courses, sample projects, InfraLab rows, and links. Progress and readiness start at 0 with not_started / planned statuses so you track from scratch.

Full reset (drop DB, reapply migrations, seed):

```bash
npm run db:reset
```

Same as `npx prisma migrate reset`. Alternatively: `./scripts/db-reset.sh`.

Other scripts

| Script | Purpose |
|--------|---------|
| `npm run db:seed` | Run seed only |
| `npm run db:push` | Push schema without a new migration (quick local experiments; prefer migrations for shared branches) |
| `npm run db:studio` | Open Prisma Studio |

### Development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the dashboard (route group `(dashboard)`; home is `/`).

### Docker

```bash
docker compose up --build
```

## Deployment (optional — Vercel + Neon)

The app stays local-first on SQLite by default. For production on Vercel, use a hosted PostgreSQL database (for example [Neon](https://neon.tech)).

Local (unchanged)

- Keep `provider = "sqlite"` in `prisma/schema.prisma` and `DATABASE_URL="file:./prisma/dev.db"` in `.env`.
- Use `npx prisma migrate dev` and `npm run db:seed` as above.

Production outline

1. Create a Neon (or other Postgres) database and copy its connection string.
2. In `prisma/schema.prisma`, switch the datasource to PostgreSQL:

   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```

3. In Vercel, set `DATABASE_URL` (often with `?sslmode=require` for Neon).
4. Run `npx prisma migrate deploy` against that URL (from CI or locally with a production env file).
5. Optionally `npm run db:seed` on a fresh database if you want demo data there.

Runtime note: `src/lib/db/index.ts` uses the SQLite adapter for local development. For Postgres in production you would use a standard `PrismaClient` setup (and optionally `@prisma/adapter-pg`) instead of `better-sqlite3` — plan that when you switch providers; it does not affect local SQLite.

Useful production env vars:

| Variable | Required | Purpose |
|----------|----------|---------|
| `DATABASE_URL` | Yes (prod) | Postgres connection string |
| `GITHUB_TOKEN` | No | Higher GitHub API rate limits for public sync |

Build: `npm run build` (CI and Vercel rely on `postinstall` → `prisma generate`).

## Project structure

```
├── .env.example              # DATABASE_URL examples (SQLite + Neon-style)
├── .github/workflows/        # CI (lint, tsc, build)
├── data/                     # Sample import YAML/JSON
├── prisma/
│   ├── schema.prisma
│   ├── seed.ts               # Seed orchestration
│   ├── seed-data.ts          # Static defs for seed
│   ├── migrations/
│   └── dev.db                # Local SQLite (gitignored when generated)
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
2. `npx prisma generate`
3. `npm run lint`
4. `npx tsc --noEmit`
5. `npm run build`

`DATABASE_URL` is set to `file:./prisma/dev.db` for generate/build (no migrate step; schema must match generated client).

## Database

- Local: SQLite file at `DATABASE_URL` (default `file:./prisma/dev.db`).
- Production: Same schema can target PostgreSQL after changing `provider` and `DATABASE_URL` (see [Deployment](#deployment-optional--vercel--neon)).

Main models: `UserSettings`, `SkillCategory`, `Skill`, `SkillPrereq`, `Course`, `Certification`, `Project`, `InfraLab`, `GitHubProfile`, `GitHubRepo`, `ActivityLog`, plus join tables listed above.

## Future improvements

- [ ] Authentication (e.g. NextAuth / Auth.js with GitHub)
- [ ] First-class Postgres client path in `src/lib/db` (adapter or direct client) for production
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
