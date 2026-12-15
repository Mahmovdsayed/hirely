# `@hirely/ui`

Shared component library for Hirely web apps built with **shadcn/ui**, **UI SDK** (`@ui-sdk/react`), **Tailwind CSS v4**, and **`cnfast`**.

- Preset: `b1a12EvCa` (`ui-sdk-mira`, `mauve` / `blue`, `large` radius)
- Features: RTL enabled (`rtl: true`), pointer cursors on enabled buttons (`--pointer`), dark mode support

## Tree-Shaken Subpath Imports

`@hirely/ui` intentionally has **no barrel `index.ts`**. Import only the exact component, hook, or utility you need so heavy dependencies (like `recharts` in `chart.tsx` or `shiki` in `code-block.tsx`) are never pulled into pages that don't use them:

```tsx
import { Button } from "@hirely/ui/components/button"
import { Card, CardContent, CardHeader, CardTitle } from "@hirely/ui/components/card"
import { cn } from "@hirely/ui/lib/utils"
import { useIsMobile } from "@hirely/ui/hooks/use-mobile"
```

Importing `@hirely/ui/components/button` only pulls in `button.tsx`, `@ui-sdk/react/button`, `class-variance-authority`, and `cnfast`.

## Setup in a Client App (Next.js)

1. **Add `@hirely/ui` to `package.json`** and configure `next.config.ts`:

```ts
const nextConfig = {
  transpilePackages: ["@hirely/ui"],
}

export default nextConfig
```

2. **Import the shared styles** in your app's `globals.css` (and include `@source` so Tailwind v4 scans `@hirely/ui` classes):

```css
@import "@hirely/ui/globals.css";
@source "../../../packages/ui/src";
```

3. **Configure fonts via `next/font/google`** in your root `layout.tsx` (sets `--font-inter` used by `@hirely/ui/globals.css`, avoiding duplicate CSS font imports):

```tsx
import { Inter } from "next/font/google"

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
})

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr" className={inter.variable}>
      <body>{children}</body>
    </html>
  )
}
```

4. **Set document direction** (`dir="rtl"` for `ar`, `dir="ltr"` for `en`) on `<html>`. UI SDK reads `dir` from the document—no `DirectionProvider` or `TooltipProvider` wrapper is required.

## UI SDK Composition Notes

- Use the `render` prop instead of `asChild` (and no `nativeButton` prop):

```tsx
<Button render={<a href="/login" />}>Sign in</Button>
```

- Toggle dark mode by toggling the `.dark` class on `<html>`.

## Package Exports

- `@hirely/ui/components/<name>` → `src/components/<name>.tsx`
- `@hirely/ui/hooks/<name>` → `src/hooks/<name>.ts`
- `@hirely/ui/lib/utils` → `src/lib/utils.ts` (`cn`, `ClassValue` from `cnfast`)
- `@hirely/ui/lib/highlighter` → `src/lib/highlighter.tsx` (lazy `shiki` loader)
- `@hirely/ui/globals.css` → `src/styles/globals.css`

## Scripts

```bash
bun run --cwd packages/ui typecheck
bun run --cwd packages/ui lint
```
