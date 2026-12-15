# `@hirely/api-client`

Lightweight, strongly-typed RPC client for the Hirely API across web (Next.js), mobile (Expo/React Native), and server environments.

## Exports

- `@hirely/api-client` — re-exports `apiClient`, `createApiClient`, `ApiClientError`, `resolveApiBaseUrl`, and TypeScript types (`ApiClientInstance`, `ApiClientConfig`, `ValidationIssue`).
- `@hirely/api-client/client` — client factory, default instance, and error class.
- `@hirely/api-client/env` — `resolveApiBaseUrl()`.

## Quick Start

### Default client (Web / cookie-based auth)

```ts
import { apiClient, ApiClientError } from "@hirely/api-client"

try {
  const { user, message } = await apiClient.profile.complete(
    { role: "freelancer", displayName: "Mahmoud" },
    { lang: "en" }
  )
} catch (error) {
  if (error instanceof ApiClientError) {
    console.error(error.status, error.message, error.errors)
  }
}
```

### Custom client (Mobile / Bearer token / dynamic locale)

```ts
import { createApiClient } from "@hirely/api-client"

export const client = createApiClient({
  baseUrl: "https://api.hirely.example",
  basePath: "/v2",
  getLang: () => currentLocale,
  getToken: async () => await getAccessToken(),
})
```

## Configuration (`ApiClientConfig`)

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `baseUrl` | `string` | `NEXT_PUBLIC_API_URL` / `EXPO_PUBLIC_API_URL` / `API_URL` / `http://localhost:3000` | API origin URL |
| `basePath` | `string` | `NEXT_PUBLIC_API_BASE_PATH` / `EXPO_PUBLIC_API_BASE_PATH` / `/v2` | API base path prefix |
| `credentials` | `RequestCredentials` | `"include"` | Fetch credentials mode |
| `getLang` | `() => Locale \| undefined` | `undefined` | Supplies the `x-lang` header (`"en"` \| `"ar"`) when not passed per request |
| `getToken` | `() => string \| null \| undefined \| Promise<string \| null \| undefined>` | `undefined` | Supplies the `Authorization: Bearer <token>` header |
| `fetch` | `typeof globalThis.fetch` | `globalThis.fetch` | Custom `fetch` implementation |

## Available Methods

- `client.health.root(options?)` — `GET /`
- `client.health.status(options?)` — `GET /health`
- `client.profile.complete(body, options?)` — `POST /profile/complete` (`CompleteProfileInput`)
- `client.request<TResponse, TBody>(method, path, options?)` — generic typed request helper (supports JSON and `FormData` bodies, `query` params, `headers`, `lang`, and `signal`).

## Error Handling

Non-2xx responses and `{ success: false }` payloads throw `ApiClientError`:

- `error.status` — HTTP status code
- `error.message` — localized API error message
- `error.errors` — optional field validation issues (`{ target?, path, message }[]`)
- `error.data` — raw parsed response payload

## Scripts

```bash
bun run --filter @hirely/api-client typecheck
```
