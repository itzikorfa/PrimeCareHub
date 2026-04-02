# Quickstart: PrimeCareHub Development Setup

**Branch**: `001-medication-scheduler-saas`
**Date**: 2026-03-28

## Prerequisites

| Tool | Version | Install |
|------|---------|---------|
| Node.js | 20 LTS | https://nodejs.org |
| pnpm | 9+ | `npm i -g pnpm` |
| PostgreSQL | 16 | local install or Docker |
| Expo CLI | bundled via pnpm | via workspace |

---

## 1. Clone & Install

```bash
git clone <repo-url> PrimeCareHub
cd PrimeCareHub
pnpm install
```

> **Note**: A `.npmrc` with `shamefully-hoist=true` is required for certain Expo native packages. This is included in the repo root.

---

## 2. Environment Variables

```bash
# apps/backend
cp apps/backend/.env.example apps/backend/.env
```

Required variables in `apps/backend/.env`:
```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/primecarehuib
JWT_ACCESS_SECRET=<random 64-char string>
JWT_REFRESH_SECRET=<random 64-char string>
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
MAIL_HOST=smtp.example.com
MAIL_PORT=587
MAIL_USER=noreply@example.com
MAIL_PASS=<smtp-password>
MAIL_FROM="PrimeCareHub <noreply@example.com>"
ADMIN_SEED_EMAIL=admin@example.com
ADMIN_SEED_PASSWORD=<strong-password>
PORT=3000
```

```bash
# apps/mobile
cp apps/mobile/.env.example apps/mobile/.env
```

Required variables in `apps/mobile/.env`:
```env
EXPO_PUBLIC_API_URL=http://localhost:3000/api/v1
```

---

## 3. Database Setup

```bash
# Start PostgreSQL (if using Docker)
docker run -d --name primecarehuib-db \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=primecarehuib \
  -p 5432:5432 postgres:16

# Run migrations
pnpm --filter backend db:migrate

# Seed admin user
pnpm --filter backend db:seed
```

---

## 4. Run Development Servers

Open three terminal tabs:

```bash
# Terminal 1: Backend API (http://localhost:3000)
pnpm dev:backend

# Terminal 2: Mobile app on iOS/Android simulator
pnpm dev:mobile

# Terminal 3: Mobile app on Web (http://localhost:8081)
pnpm dev:web
```

These commands are defined at the monorepo root `package.json`:
```json
{
  "scripts": {
    "dev:backend": "pnpm --filter backend dev",
    "dev:mobile": "pnpm --filter mobile start",
    "dev:web":    "pnpm --filter mobile web",
    "test":       "turbo run test",
    "lint":       "turbo run lint",
    "format":     "turbo run format"
  }
}
```

---

## 5. Health Check

Once the backend is running:

```bash
curl http://localhost:3000/api/v1/health
# → { "status": "ok", "timestamp": "2026-03-28T10:00:00Z" }
```

---

## 6. Running Tests

```bash
# All tests
pnpm test

# Backend only
pnpm --filter backend test

# Mobile only
pnpm --filter mobile test

# With coverage
pnpm --filter backend test:cov
```

---

## 7. Database Migrations (during development)

```bash
# Generate a new migration after changing schema.ts
pnpm --filter backend db:generate

# Apply pending migrations
pnpm --filter backend db:migrate

# Open Drizzle Studio (visual DB browser)
pnpm --filter backend db:studio
```

---

## 8. Project Structure

```
PrimeCareHub/
├── apps/
│   ├── backend/                 # NestJS REST API
│   │   ├── src/
│   │   │   ├── modules/
│   │   │   │   ├── auth/
│   │   │   │   ├── users/
│   │   │   │   ├── medications/
│   │   │   │   ├── global-catalog/
│   │   │   │   ├── schedules/
│   │   │   │   ├── reminders/
│   │   │   │   └── admin/
│   │   │   ├── db/
│   │   │   │   ├── schema.ts    # Drizzle schema (single source of truth)
│   │   │   │   └── drizzle.module.ts
│   │   │   └── main.ts
│   │   ├── migrations/          # drizzle-kit output
│   │   ├── test/
│   │   └── .env.example
│   │
│   └── mobile/                  # Expo app (iOS + Android + Web)
│       ├── app/                 # Expo Router file-based routes
│       │   ├── (auth)/
│       │   │   ├── login.tsx
│       │   │   ├── signup.tsx
│       │   │   └── reset-password.tsx
│       │   ├── (app)/           # Protected routes (layout with auth guard)
│       │   │   ├── medications/
│       │   │   │   ├── index.tsx
│       │   │   │   ├── new.tsx
│       │   │   │   └── [id]/
│       │   │   │       ├── index.tsx
│       │   │   │       ├── edit.tsx
│       │   │   │       └── schedules/
│       │   │   │           ├── new.tsx
│       │   │   │           └── [sid]/edit.tsx
│       │   │   ├── reminders.tsx
│       │   │   └── _layout.tsx  # Auth guard wrapper
│       │   ├── admin/
│       │   │   └── approvals.tsx
│       │   └── index.tsx        # Landing page
│       ├── components/
│       │   ├── PillIcon/        # Cross-platform SVG pill component
│       │   ├── MedicationForm/
│       │   └── ScheduleForm/
│       └── .env.example
│
└── packages/
    └── shared/                  # @primecarehuib/shared
        ├── src/
        │   ├── types/           # TypeScript interfaces
        │   │   ├── user.ts
        │   │   ├── medication.ts
        │   │   ├── schedule.ts
        │   │   ├── reminder.ts
        │   │   └── icon-spec.ts
        │   ├── schemas/         # Zod validation schemas
        │   │   ├── medication.schema.ts
        │   │   ├── schedule.schema.ts
        │   │   └── auth.schema.ts
        │   └── locales/         # i18n translation files
        │       ├── en.json
        │       └── he.json
        └── package.json
```

---

## 9. Key Architectural Notes

- **shared package** exports TypeScript types and Zod schemas used by both the backend (DTO validation) and the mobile app (form validation).
- **iconSpec** is always derived server-side from medication fields; the client never sends it directly.
- **PillIcon component** reads an `IconSpec` object and renders cross-platform SVG using `react-native-svg`.
- **Background worker** (`RemindersModule`) runs every 10 minutes and is idempotent — safe to run multiple times.
- **Admin accounts** are seeded via `db:seed`; there is no admin self-registration endpoint.
