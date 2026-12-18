# Bongkar CV

> Your Career, Beautifully Presented.

Open-source, AI-assisted CV and portfolio builder. Monorepo: Go (Chi) API + Next.js web app + PostgreSQL.

## Status

| Phase | Scope | State |
|---|---|---|
| 1 | Foundation: monorepo, Go API skeleton, health, Compose, CI | done |
| 2 | Backend: migrations, SQLC, resume domain, REST, OpenAPI | next |
| 3 | Frontend: design system, landing, editor, templates | planned |
| 4 | AI (Qwen) | planned |
| 5 | PDF + portfolio | planned |
| 6 | Production hardening | planned |

## Quick start

Requires Go 1.26+, Node 22+, pnpm 10+, Docker.

```sh
cp .env.example .env        # then edit secrets
docker compose up -d postgres
cd apps/api && go run ./cmd/api
curl localhost:8080/healthz
```

Endpoints: `GET /healthz` (liveness), `GET /readyz` (checks DB).

## Layout

- `apps/api` - Go modular monolith (`internal/modules/*`, `internal/platform/*`)
- `apps/web` - Next.js app (Phase 3)
- `packages/*` - shared UI, generated API client, config
- `infra/docker` - Dockerfiles; `docs/` - architecture notes

## Decisions

- Config only via env vars; wildcard CORS is rejected at startup.
- Request logs never include headers, query strings or bodies (future ownership tokens stay out of logs).
- Per-IP token-bucket rate limiting and body-size limit on every route.
- Dependencies pinned via `go.sum`; Go version set in `go.mod`.
