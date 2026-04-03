# PrimeCareHub Development Guidelines

Auto-generated from all feature plans. Last updated: 2026-04-03

## Active Technologies
- TypeScript 5.4 (all workspaces); Node.js 20 LTS (backend) + NestJS v10, Drizzle ORM 0.32, Zod 3, Expo SDK 53, React Native 0.79, Expo Router v5 (002-per-schedule-dose-view)
- PostgreSQL 16 — schema migration via drizzle-ki (002-per-schedule-dose-view)

- TypeScript 5.4 (all workspaces); Node.js 20 LTS (backend); React Native 0.76 (mobile) (001-medication-scheduler-saas)

## Active Database

- PostgreSQL 16 (primary data store); Drizzle ORM; drizzle-kit for migrations

## Project Structure

```text
PrimeCareHub/
├── apps/backend/     # NestJS REST API (src/modules/: auth, users, medications, global-catalog, schedules, reminders, admin)
├── apps/mobile/      # Expo SDK 52, Expo Router v4, NativeWind v4, react-native-svg
└── packages/shared/  # @primecarehuib/shared — TypeScript types, Zod schemas, i18n locales
```

## Commands

```bash
pnpm install               # Install all workspaces
pnpm dev:backend           # NestJS API on :3000
pnpm dev:mobile            # Expo mobile (iOS/Android)
pnpm dev:web               # Expo web on :8081
pnpm test                  # All tests (Vitest backend, Jest mobile)
pnpm lint                  # ESLint across all workspaces
pnpm format                # Prettier across all workspaces
pnpm --filter backend db:migrate   # Apply DB migrations
pnpm --filter backend db:generate  # Generate migration from schema changes
pnpm --filter backend db:seed      # Create admin user from env vars
```

## Code Style

- TypeScript strict mode everywhere
- NestJS: use `class-validator` DTOs; never trust client input; `iconSpec` always derived server-side
- React Native / Expo: NativeWind v4 utility classes for styling; Platform.select or `.web.tsx` files for platform divergence
- All user-facing strings go through `react-i18next` — no hardcoded text in components
- Zod schemas in `packages/shared` are the single validation source for both backend DTOs and mobile forms

## Recent Changes
- 002-per-schedule-dose-view: Added TypeScript 5.4 (all workspaces); Node.js 20 LTS (backend) + NestJS v10, Drizzle ORM 0.32, Zod 3, Expo SDK 53, React Native 0.79, Expo Router v5

- 001-medication-scheduler-saas: Added TypeScript 5.4 (all workspaces); Node.js 20 LTS (backend); React Native 0.76 (mobile)

<!-- MANUAL ADDITIONS START -->
<!-- MANUAL ADDITIONS END -->
