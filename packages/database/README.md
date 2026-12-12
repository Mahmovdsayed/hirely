# @hirely/database

`@hirely/database` is Hirely’s PostgreSQL data layer. It defines the relational
schema, creates the typed Drizzle client for Neon, and keeps schema migrations
with the code that defines them.

## Responsibilities

- Defines database tables and their relationships under `src/schema/`.
- Provides a shared ID generator based on UUIDv7.
- Exposes the Neon-backed Drizzle client for application queries.
- Tracks SQL migrations generated from schema changes.
- Defines the user, session, account, and verification tables used by
  Better Auth.

Authentication owns login and session behavior; this package owns the tables
that persist that data. The schema exports can be imported independently from
the client, so tooling that only needs table definitions does not initialize a
database connection.

The connection reads `DATABASE_URL` from the shared `@hirely/env` package. The
URL is supplied by the deployment environment or the repository’s local `.env`
file.
