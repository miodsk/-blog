# Agent Guidelines (AGENTS.md)

This repository is a Next.js App Router blog with Tailwind CSS v4 and Supabase.
These rules are for agentic coding tools working in `H:\node\next\blog`.

Checked for additional agent rules:
- No Cursor rules: `.cursor/rules/**` and `.cursorrules` not present.
- No Copilot rules: `.github/copilot-instructions.md` not present.

## Project Facts
- Framework: Next.js 16.1.6 (App Router)
- Language: TypeScript 5, `strict: true` (`tsconfig.json`)
- Styling: Tailwind CSS v4 (CSS-first) in `src/app/globals.css`
- UI primitives: shadcn-style components in `src/components/ui` (Radix UI + CVA)
- DB: Supabase via `@supabase/supabase-js`
- React: 19.2.3, React Compiler enabled (`next.config.ts`)

## Commands (Build / Typecheck / Lint / Test)

Run from repo root:

```bash
# Install deps
npm install

# Dev server
npm run dev

# Production build (also the best “CI check” right now)
npm run build

# Start production server
npm start

# Regenerate Supabase types
npm run gen-types
```

Typecheck (no dedicated script, but works):

```bash
npx tsc -p tsconfig.json --noEmit
```

Lint:
- Not configured (no ESLint config / no `npm run lint`). Do not add or change lint tooling unless explicitly requested.

Tests:
- Not configured (no Jest/Vitest/Playwright config and no test scripts).
- “Run a single test” is currently N/A. If a test framework is added later, document:
  - full test run
  - single-file run
  - single-test-name run (`-t` / `--grep`)

## Repository Layout

Key directories:
- `src/app`: App Router routes, `layout.tsx`, `page.tsx`, `globals.css`
- `src/app/components`: app-level shared components + barrel `src/app/components/index.ts`
- `src/components/ui`: reusable UI primitives (shadcn-style)
- `src/lib`: utilities (`src/lib/utils.ts`) and Supabase client (`src/lib/supabaseClient.ts`)
- `src/types`: generated types (e.g. `src/types/supabase.ts`)

## Coding Conventions

### TypeScript
- Strict mode is required; do not suppress errors (`any`, `@ts-ignore`, `@ts-expect-error` are forbidden).
- Prefer explicit return types for exported helpers and server actions.
- Use `import type` for type-only imports.

### Formatting
- There is no enforced formatter. Files currently mix semicolons/quotes/indentation.
- Preserve the existing style of the file you edit; avoid drive-by reformatting.

### Imports
Use this ordering (match file-local style):
1) External packages
2) Next.js / React
3) Internal aliases (`@/…`)
4) Relative imports
5) Type-only imports (`import type …`) where appropriate

Path aliases:
- Prefer `@/*` (see `tsconfig.json` paths).
- shadcn aliases from `components.json`: `@/components`, `@/components/ui`, `@/lib`, `@/hooks`.

### Naming
- Routes: `src/app/**/page.tsx` (filename is always `page.tsx`).
- Page component: `export default function Page()` (note: `src/app/pages/contact/page.tsx` currently violates this).
- Layout component: `export default function RootLayout()`.
- Components: PascalCase (files and exported symbols).
- Hooks: `useSomething` and file name `use-something.ts`.
- Utilities: camelCase; keep pure helpers in `src/lib/*`.

### React / Next.js
- Default to Server Components; add `'use client'` only when needed.
- Use Next.js Metadata API (`export const metadata`) where applicable.
- React Compiler is enabled in `next.config.ts`; do not disable or work around it.

## Tailwind CSS v4 (CSS-first)

Tailwind is configured via CSS in `src/app/globals.css`:
- `@import "tailwindcss";`
- `@plugin "tailwindcss-animate";`
- `@custom-variant dark (&:is(.dark *));`
- `@theme inline { … }` mapping CSS variables to Tailwind tokens

Guidelines:
- Use existing design tokens (`--color-*`, `--radius-*`) instead of hardcoding new hex values.
- Prefer semantic tokens: `bg-background text-foreground border-border`.

## UI Components (shadcn-style)

Patterns live in `src/components/ui/*`:
- Use `cn()` from `src/lib/utils.ts` for class merging.
- Use `class-variance-authority` (CVA) for variants (see `src/components/ui/button.tsx`).
- Prefer `data-slot` attributes and variant props patterns already used in UI components.

## Error Handling & Security

- Never commit secrets. `.env` must remain untracked.
- Validate required env vars early (see `src/lib/supabaseClient.ts`).
- No empty `catch` blocks; handle or rethrow with context.
- Avoid `console.log` in production code.

## Known Issues / TODOs (do not fix unless asked)

- `src/app/pages/contact/page.tsx` exports `function page()` (should be `Page`).
- Some files are placeholders / minimal: `src/hooks/use-mobile.ts`, `src/context/AuthContext.ts`, `src/app/components/images.ts`.
