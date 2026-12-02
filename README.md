# WhatsApp Shared Inbox

A monorepo with a NestJS API (`apps/api`), an Angular web app (`apps/web`), PostgreSQL and Redis.

## Prerequisites

- Node.js 26 (the version is pinned in `.nvmrc`)
- Docker Desktop

## Run everything in Docker

```sh
cp .env.example .env
docker compose --profile app up -d --build
```

- Web app: http://localhost:4200
- API health check: http://localhost:3000/health

Database migrations are applied automatically before the API starts.
Stop everything with `docker compose --profile app down`. Add `--volumes` to also delete the local data.

## Develop with npm

This runs only PostgreSQL and Redis in Docker, and the apps on your machine with live reload.

```sh
cp .env.example .env
npm ci
docker compose up -d
npm run db:generate --workspace apps/api
npm run db:deploy --workspace apps/api
npm run start:dev --workspace apps/api
npm run start --workspace apps/web
```

If a port is already in use on your machine, change it in `.env`. When you change `POSTGRES_PORT`, change the port in `DATABASE_URL` to match.

## Commands

Run these from the repository root.

| Command                | What it does                               |
| ---------------------- | ------------------------------------------ |
| `npm run lint`         | Lints the whole repository                 |
| `npm run lint:fix`     | Lints and fixes what can be fixed          |
| `npm run typecheck`    | Type-checks the API                        |
| `npm test`             | Runs the unit tests                        |
| `npm run test:cov`     | Runs the unit tests and enforces coverage  |
| `npm run build`        | Builds the API and the web app             |
| `npm run format`       | Formats the whole repository with Prettier |
| `npm run format:check` | Checks formatting without changing files   |

The API end-to-end tests need the database running:

```sh
npm run test:e2e --workspace apps/api
```

## Coding standards

Formatting, lint rules, naming, folder structure, API conventions, the Git workflow and testing rules are in [CONTRIBUTING.md](./CONTRIBUTING.md). Read it before your first pull request.

## Database changes

Edit `apps\api\src\shared\database\schema.prisma`, then create a migration:

```sh
npm run db:migrate --workspace apps/api -- --name describe-your-change
npm run db:generate --workspace apps/api
```

Commit the new folder under `apps/api/prisma/migrations`.

## Continuous integration

Every pull request and every push to `main` runs the checks in `.github/workflows/ci.yml`: formatting, lint, type checks, tests with coverage, builds, and a Docker build with a smoke test of the full stack. Pull requests also get a check that the title follows Conventional Commits.

## Staging on Render

`render.yaml` defines the staging environment on Render's free plans: the API, the web app, PostgreSQL and a Redis-compatible Key Value instance. After a push to `main`, Render deploys once every CI check has passed. The API applies pending database migrations each time it starts.

Free-plan limits:

- The API sleeps after 15 minutes without traffic and takes about a minute to wake.
- The database is deleted about 30 days after creation unless it is upgraded.
- The Key Value instance loses its data whenever it restarts.
