# Hirely API

The API is Hirely’s backend application. It runs on Bun with Elysia and owns
HTTP routing, request handling, and coordination between shared packages.

## Responsibilities

- Exposes application endpoints and health information.
- Hosts Better Auth’s HTTP endpoints under `/v2/api/auth/*`.
- Validates incoming data with shared schemas and returns shared response types.
- Coordinates database, authentication, email, environment, and optional Redis
  functionality through their workspace packages.

## Package boundaries

- `@hirely/auth` owns Better Auth configuration and authentication types.
- `@hirely/database` owns PostgreSQL schemas, Neon connectivity, and migrations.
- `@hirely/email` defines the application email transport boundary.
- `@hirely/env` validates and exposes process configuration in one place.
- `@hirely/redis` provides the optional Redis client used for cache or
  coordination workloads.
- `@hirely/types` contains shared domain and API types.
- `@hirely/validations` contains request and input validation schemas.

The API is the composition layer: domain rules and reusable infrastructure
belong in the shared packages, while endpoint behavior belongs here.

## Source layout

```text
src/
├── app.ts                    # Builds the Elysia app and connects route modules/plugins
├── index.ts                  # Starts the Bun HTTP server
├── constants/                # Cache and rate-limit defaults
├── middleware/               # Request validation, localization, cache, and rate limits
├── modules/
│   ├── auth/                 # Better Auth HTTP routes and auth-specific limits
│   └── health/               # API root and health endpoints
└── observability/            # Request logs and operational visibility
```

Keep feature endpoints and their handlers under `modules/<feature>/`. Use
`app.ts` to mount modules and shared middleware; keep `index.ts` limited to
server startup.
