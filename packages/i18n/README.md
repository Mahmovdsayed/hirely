# Hirely i18n

`@hirely/i18n` is Hirely’s shared locale, formatting, and translation foundation. It is a private Bun workspace package, not a registry package.

## Workspace registration

The root workspace pattern includes `packages/*`, and the i18n package is already registered. Dependencies for the monorepo are installed with `bun install` from the repository root.

A future Hirely app or package consumes i18n through a workspace dependency:

```json
{
  "dependencies": {
    "@hirely/i18n": "workspace:*"
  }
}
```

After a workspace manifest changes, `bun install` refreshes workspace links and the lockfile. Framework-specific integration libraries remain dependencies of the consuming app.

## Locale model and core API

The shared locale table is the source of truth. English (`en`, `en-US`, LTR) and Arabic (`ar`, `ar-EG`, RTL) are supported, with English as the default. Region-tagged values such as `ar-EG` resolve to the supported `ar` locale; unsupported values resolve to the default.

```ts
import {
  defaultLocale,
  formatCurrency,
  formatDate,
  formatNumber,
  formatRelativeTime,
  getDirection,
  getLocaleConfig,
  isValidLocale,
  locales,
  resolveLocale,
} from "@hirely/i18n/core"

const locale = resolveLocale("ar-EG")
const direction = getDirection(locale)
const formattedDate = formatDate(new Date(), locale)
const formattedNumber = formatNumber(1234.5, locale)
const formattedPrice = formatCurrency(1250, "EGP", locale)
const relativeTime = formatRelativeTime(-2, "day", locale)
```

The same framework-independent exports are available from `@hirely/i18n`. The `/core` entry is a narrower import for consumers that only need locale metadata and native `Intl` formatting.

## Example message namespaces

Example dictionaries are organized under `messages/en/` and `messages/ar/`. Package exports expose each locale and namespace separately:

```ts
import commonEnglish from "@hirely/i18n/messages/en/common.json"
import webArabic from "@hirely/i18n/messages/ar/web.json"
```

The current examples cover `common`, `web`, `app`, `auth`, `docs`, `developers`, `errors`, and `emails`. Namespace keys have matching structures across both locales. The email namespace supplies strings for email templates; it does not include an email transport.

Additional namespaces follow the same `<locale>/<namespace>.json` layout and are exposed through the message export pattern. App integrations can load only the locale and namespaces they need; dictionaries are not re-exported from the package root.

## Next.js and next-intl

The `/next` entry provides shared routing settings, a navigation adapter, a localized path helper, and a request-config callback factory. `next-intl` remains an application-level dependency. The adapter accepts both the current `locale` request context and the earlier `requestLocale` context. See the [next-intl routing setup](https://next-intl.dev/docs/routing/setup) and [navigation API](https://next-intl.dev/docs/routing/navigation) documentation for the framework APIs.

```ts
import { getRequestConfig as withNextIntl } from "next-intl/server"
import { getRequestConfig } from "@hirely/i18n/next"

const loadMessages = async (locale: "en" | "ar") => {
  if (locale === "ar") {
    const [common, web] = await Promise.all([import("@hirely/i18n/messages/ar/common.json"), import("@hirely/i18n/messages/ar/web.json")])
    return { common: common.default, web: web.default }
  }

  const [common, web] = await Promise.all([import("@hirely/i18n/messages/en/common.json"), import("@hirely/i18n/messages/en/web.json")])
  return { common: common.default, web: web.default }
}

export default withNextIntl(getRequestConfig(loadMessages))
```

`createNavigation` adapts `createNavigation` from `next-intl/navigation` to the shared routing object. Request configuration, route segments, app layouts, and proxy or middleware files remain app-owned concerns.

## Native integration

The `/native` entry returns i18next-compatible configuration and provides persistent locale preference and direction helpers. `i18next` and `react-i18next` remain dependencies of the consuming native app; the shared package does not initialize them or import Expo modules.

```ts
import { configureNativeI18n, resolveDeviceLocale } from "@hirely/i18n/native"

const locale = resolveDeviceLocale(deviceLanguageTags)
await i18next.init(configureNativeI18n({ locale, resources }))
```

`deviceLanguageTags`, translation resources, and a storage adapter are supplied by the app’s platform integration. `applyNativeDirection` accepts a controller with `allowRTL` and `forceRTL` methods, so React Native’s direction manager can be connected without becoming a core dependency.

## Backend integration

The `/server` entry resolves explicit locales or `Accept-Language` headers and exposes a dictionary-backed translator. It has no Hono dependency or middleware.

```ts
import { createTranslator, resolveRequestLocale } from "@hirely/i18n/server"

const locale = resolveRequestLocale(undefined, request.headers.get("accept-language"))
const t = createTranslator(messages, locale)
const title = t("common.appName")
```

The backend supplies a dictionary already loaded from a package namespace or another approved source. The i18n package performs no network, database, or Redis access.

## Exports and dependencies

- `@hirely/i18n` and `@hirely/i18n/core`: locale metadata, locale utilities, and `Intl` formatters. The root entry does not expose server-only helpers.
- `@hirely/i18n/next`: routing configuration, request callback, navigation adapter, and localized paths.
- `@hirely/i18n/native`: i18next-compatible options, locale storage adapters, device locale selection, and RTL control.
- `@hirely/i18n/server`: request locale resolution and translation lookup.
- `@hirely/i18n/messages/<locale>/<namespace>.json`: individual dictionary files.

The package adds no runtime dependencies. Its development dependencies are limited to Hirely’s shared TypeScript configuration and TypeScript itself. Framework libraries are installed at the app boundary when an app is created.
