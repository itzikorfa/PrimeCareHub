# PrimeCareHub

Cross-platform SaaS medication scheduler with pill visuals.
Runs on iOS, Android, and Web from a single TypeScript codebase.

## Prerequisites

- Node.js 20 LTS
- pnpm 9+ (`npm i -g pnpm`)
- Docker (for PostgreSQL) or a local PostgreSQL 16 instance

## Quick Start

```bash
# 1. Install dependencies
pnpm install

# 2. Start PostgreSQL
pnpm docker:up

# 3. Configure environment
cp apps/backend/.env.example apps/backend/.env
cp apps/mobile/.env.example apps/mobile/.env

# 4. Run database migrations and seed admin user
pnpm --filter backend db:migrate
pnpm --filter backend db:seed

# 5. Start development servers (three terminals)
pnpm dev:backend   # API on http://localhost:3000/api/v1
pnpm dev:web       # Web app on http://localhost:8081
pnpm dev:mobile    # Expo Go / simulator (scan QR or press i/a)
```

## Health Check

```bash
curl http://localhost:3000/api/v1/health
# → { "status": "ok", "timestamp": "..." }
```

## Default Admin Account

After running `db:seed`, log in with:
- **Email**: `admin@primecarehuib.local`
- **Password**: `Admin1234!`

(Change these in `apps/backend/.env` before seeding)

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev:backend` | NestJS API in watch mode |
| `pnpm dev:web` | Expo web on :8081 |
| `pnpm dev:mobile` | Expo Go (native) |
| `pnpm test` | All tests |
| `pnpm lint` | ESLint across all workspaces |
| `pnpm format` | Prettier across all workspaces |
| `pnpm docker:up` | Start PostgreSQL container |
| `pnpm docker:down` | Stop PostgreSQL container |
| `pnpm --filter backend db:generate` | Generate migration from schema changes |
| `pnpm --filter backend db:migrate` | Apply pending migrations |
| `pnpm --filter backend db:studio` | Open Drizzle Studio (DB browser) |
| `pnpm --filter backend db:seed` | Create admin user |
| `pnpm --filter backend db:clean` | Wipe all user data (keeps schema) |

## Project Structure

```
PrimeCareHub/
├── apps/
│   ├── backend/     # NestJS REST API
│   └── mobile/      # Expo app (iOS + Android + Web)
├── packages/
│   └── shared/      # @primecarehuib/shared — types, schemas, utils
└── specs/           # Design documents (plan, spec, tasks)
```

## Tech Stack

- **Mobile**: Expo SDK 53, React Native 0.79, Expo Router v5, NativeWind v4, react-native-svg
- **Backend**: NestJS v10, Drizzle ORM 0.32, PostgreSQL 16, @nestjs/schedule
- **Shared**: TypeScript 5.4, Zod schemas, `deriveIconSpec`, `humanReadableSchedule`
- **Monorepo**: pnpm workspaces + Turborepo

## API Overview

| Resource | Endpoints |
|----------|-----------|
| Auth | `POST /auth/register`, `/auth/login`, `/auth/logout`, `/auth/refresh`, `/auth/forgot-password`, `/auth/reset-password` |
| Users | `GET /users/me`, `PATCH /users/me` |
| Medications | `GET/POST /medications`, `GET/PATCH/DELETE /medications/:id`, `POST /medications/:id/submit-global`, `DELETE /medications/:id/withdraw-global` |
| Schedules | `GET/POST /medications/:id/schedules`, `PATCH/DELETE /medications/:id/schedules/:sid`, `GET /schedules/today` |
| Reminders | `GET /reminders?from=...&to=...` |
| Global Catalog | `GET /global-medications?q=...`, `POST /global-medications/:id/import` |
| Admin | `GET /admin/submissions`, `POST /admin/submissions/:id/approve`, `POST /admin/submissions/:id/reject`, `DELETE /admin/global-medications/:id` |

## Key Features

### Per-Schedule Dosage
Each time slot in a schedule carries its own dosage amount. When creating or editing a schedule you specify how many pills to take at each time — e.g. 1 pill at 08:00 and 0.5 pills at 20:00. Interval schedules have a single `intervalDosage` field.

### Today's Pills View
The **Today** tab shows all medications due today, grouped by time, with dosage per slot. Past entries are visually dimmed. Tap any row to jump to the medication detail screen.

### Database Utilities
```bash
# Reset all user data (keeps schema and enums):
pnpm --filter backend db:clean
```
