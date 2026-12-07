# Hirely

[Hirely](https://hirely.cc/) is an AI-powered career and portfolio platform for freelancers and clients. It brings professional profiles, portfolios, job discovery, AI career tools, and hiring workflows into one product. Hirely is currently under development.

## Product overview

### For freelancers

Hirely provides a structured professional profile for experience, skills, education, projects, credentials, services, and testimonials. Public projects can be imported from GitHub and organized into a portfolio. AI tools assist with professional biographies, ATS-oriented CVs, job-specific CV tailoring, career guidance, skill analysis, and professional headshots. A conversational assistant can draft profile updates for review before they are synced.

### For clients

Hirely supports browsing and filtering professional profiles, reviewing portfolios and skills, comparing candidates, and contacting freelancers through the platform. Its product overview describes semantic discovery that matches candidates by profile context as well as keywords, along with secure messaging and contract workflows.

### AI and integrations

The product site describes AI-assisted profile and CV generation, semantic talent discovery, career intelligence, GitHub project import, and Spotify listening status on public profiles. Job discovery includes both indexed opportunities and live search. An official TypeScript SDK is presented for retrieving public portfolio content in external websites and applications.

### Privacy and security

The product overview describes account-scoped, read-only public portfolio API keys, data export and deletion controls, encrypted messaging, and limits on using private documents for external model training. These are product claims from the [Hirely website](https://hirely.cc/) and are not implemented by this infrastructure-only checkout.

## Repository status

This repository is Hirely’s Bun and Turborepo workspace foundation. It does not currently contain the product applications or implement the features described above.

The reserved, empty application directories are `apps/web`, `apps/app`, `apps/auth`, `apps/docs`, `apps/developers`, `apps/api`, and `apps/mobile`.

The shared package boundaries are `ui`, `native-ui`, `types`, `validations`, `api-client`, `auth`, `database`, `i18n`, `ai`, `email`, `security`, `storage`, `redis`, `queue`, `payments`, and `config`. Several remain starter shells. The i18n package includes the shared locale and formatting API, framework adapters, and English and Arabic example dictionaries; details are in [packages/i18n/README.md](packages/i18n/README.md).

## License and usage

Hirely-owned code and materials in this repository are proprietary and all rights are reserved. Public visibility does not grant permission to reuse, modify, redistribute, or commercially exploit them. Third-party dependencies and materials remain under their own licenses. See [LICENSE](LICENSE).

A notice describes the intended terms; it cannot technically prevent people from viewing or forking a public repository. Repository access must be restricted in the hosting platform to limit who can access the source.

## Workspace conventions

Workspace packages live under `packages/` and use scoped names such as `@hirely/example`. TypeScript projects extend `@hirely/config/tsconfig/base.json`. Workspace dependencies use `workspace:*` and are linked by `bun install`.

A workspace is registered when its directory contains a `package.json`. App-specific framework dependencies and configuration belong in the relevant `apps/` workspace; shared packages do not install framework dependencies solely for future integrations.
