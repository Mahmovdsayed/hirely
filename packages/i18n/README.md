# @hirely/i18n

`@hirely/i18n` is Hirely’s shared localization foundation. It keeps locale
metadata, language direction, formatting rules, and translation messages
consistent across web, native, and backend applications.

## Responsibilities

- Defines the supported locales: English (`en`, LTR) and Arabic (`ar`, RTL).
- Resolves regional language tags to supported locales and provides a default.
- Formats dates, numbers, currencies, and relative times using locale-aware
  platform APIs.
- Stores translated message namespaces for both supported languages under
  `messages/`.
- Provides platform-specific integration helpers for Next.js, native
  internationalization libraries, and backend translation lookup.

## Boundaries

The package owns shared locale behavior and translation content. Applications
own route structure, locale selection from their platform, loading the message
namespaces they need, and connecting platform-specific libraries. Frameworks,
network services, and storage providers are not initialized by the shared core.

The same translation namespaces are maintained across English and Arabic so
applications can switch locale without changing message keys or feature code.
