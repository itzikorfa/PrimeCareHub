# Implementation Plan: PrimeCareHub — Cross-Platform Medication Scheduler SaaS

**Branch**: `001-medication-scheduler-saas` | **Date**: 2026-03-28 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-medication-scheduler-saas/spec.md`

---

## Summary

PrimeCareHub is a cross-platform SaaS medication scheduler with pill visuals. Users manage a private medication catalog (with visual icon spec), define schedules, and receive in-app and email reminders. Medications can optionally be shared to a community global catalog via an admin approval workflow. The same TypeScript codebase runs on iOS, Android, and web using Expo Router + React Native for Web.

**Technical approach**: pnpm monorepo (apps/mobile, apps/backend, packages/shared) with NestJS REST API, PostgreSQL + Drizzle ORM, JWT auth (access + refresh), @nestjs/schedule for background reminders, react-native-svg for PillIcon, and NativeWind for styling.

---

## Technical Context

**Language/Version**: TypeScript 5.4 (all workspaces); Node.js 20 LTS (backend); React Native 0.76 (mobile)
**Primary Dependencies**:
- Mobile: Expo SDK 52, Expo Router v4, NativeWind v4, react-native-svg v15, react-i18next, expo-secure-store
- Backend: NestJS v10, Drizzle ORM, @nestjs/schedule, @nestjs/jwt, bcrypt, nodemailer, class-validator
- Shared: Zod, TypeScript types, i18next locale files

**Storage**: PostgreSQL 16 (primary data store); no secondary caches in MVP
**Testing**: Vitest + supertest (backend); Jest + @testing-library/react-native (mobile)
**Target Platform**: iOS 15+, Android 13+, modern web browsers (Chrome, Safari, Firefox); Linux server (backend)
**Project Type**: Monorepo — mobile app + REST API + shared library
**Performance Goals**: Reminders screen loads in < 2 seconds; reminder emails sent within 5 minutes of scheduled time
**Constraints**: Offline-capable (app shows cached data); timezone-accurate reminders; all user data scoped per user
**Scale/Scope**: MVP targets hundreds to low-thousands of users; architecture supports horizontal scaling later

---

## Constitution Check

The project constitution file is a blank template — no project-specific rules are active. No gates apply. This section will be updated when the constitution is populated.

*Post-design re-check*: No constitution violations detected. The monorepo has 3 workspaces (under any reasonable limit). No over-engineered abstractions. No repository pattern — direct Drizzle queries in NestJS services.

---

## Project Structure

### Documentation (this feature)

```text
specs/001-medication-scheduler-saas/
├── plan.md              # This file
├── spec.md              # Feature specification
├── research.md          # Phase 0 — technology decisions
├── data-model.md        # Phase 1 — database schema
├── quickstart.md        # Phase 1 — how to run
├── contracts/
│   └── api.md           # Phase 1 — REST API contract
└── tasks.md             # Phase 2 — created by /speckit.tasks
```

### Source Code (repository root)

```text
PrimeCareHub/
├── apps/
│   ├── backend/
│   │   ├── src/
│   │   │   ├── modules/
│   │   │   │   ├── auth/
│   │   │   │   │   ├── auth.module.ts
│   │   │   │   │   ├── auth.controller.ts
│   │   │   │   │   ├── auth.service.ts
│   │   │   │   │   ├── strategies/
│   │   │   │   │   │   ├── jwt-access.strategy.ts
│   │   │   │   │   │   └── jwt-refresh.strategy.ts
│   │   │   │   │   └── guards/
│   │   │   │   │       ├── jwt-auth.guard.ts
│   │   │   │   │       └── roles.guard.ts
│   │   │   │   ├── users/
│   │   │   │   ├── medications/
│   │   │   │   ├── global-catalog/
│   │   │   │   ├── schedules/
│   │   │   │   ├── reminders/
│   │   │   │   │   ├── reminders.module.ts
│   │   │   │   │   ├── reminders.service.ts
│   │   │   │   │   ├── reminders.controller.ts
│   │   │   │   │   └── reminders.worker.ts    # @Cron every 10 min
│   │   │   │   ├── admin/
│   │   │   │   └── mail/
│   │   │   ├── db/
│   │   │   │   ├── schema.ts                  # Drizzle schema (single source of truth)
│   │   │   │   ├── drizzle.module.ts
│   │   │   │   └── migrations/
│   │   │   ├── common/
│   │   │   │   ├── decorators/
│   │   │   │   ├── filters/
│   │   │   │   └── icon-spec.util.ts          # Derives IconSpec from medication fields
│   │   │   └── main.ts
│   │   ├── test/
│   │   │   ├── unit/
│   │   │   └── integration/
│   │   ├── .env.example
│   │   └── package.json
│   │
│   └── mobile/
│       ├── app/
│       │   ├── index.tsx                      # Landing page (/)
│       │   ├── (auth)/
│       │   │   ├── _layout.tsx
│       │   │   ├── login.tsx
│       │   │   ├── signup.tsx
│       │   │   └── reset-password.tsx
│       │   ├── (app)/
│       │   │   ├── _layout.tsx                # Auth guard
│       │   │   ├── medications/
│       │   │   │   ├── index.tsx              # List
│       │   │   │   ├── new.tsx
│       │   │   │   └── [id]/
│       │   │   │       ├── index.tsx          # Detail
│       │   │   │       ├── edit.tsx
│       │   │   │       └── schedules/
│       │   │   │           ├── new.tsx
│       │   │   │           └── [sid]/
│       │   │   │               └── edit.tsx
│       │   │   └── reminders.tsx
│       │   └── admin/
│       │       └── approvals.tsx
│       ├── components/
│       │   ├── PillIcon/
│       │   │   ├── PillIcon.tsx               # Main component
│       │   │   ├── shapes/
│       │   │   │   ├── RoundPill.tsx
│       │   │   │   ├── OvalPill.tsx
│       │   │   │   ├── CapsulePill.tsx
│       │   │   │   └── Syringe.tsx
│       │   │   └── index.ts
│       │   ├── MedicationForm/
│       │   ├── ScheduleForm/
│       │   └── GlobalCatalogSearch/
│       ├── hooks/
│       │   ├── useAuth.ts
│       │   ├── useMedications.ts
│       │   └── useReminders.ts
│       ├── services/
│       │   └── api.ts                         # Typed API client wrapping fetch
│       ├── store/
│       │   └── auth.store.ts                  # Access token in-memory; refresh in expo-secure-store
│       ├── .env.example
│       └── package.json
│
├── packages/
│   └── shared/
│       ├── src/
│       │   ├── types/
│       │   │   ├── user.ts
│       │   │   ├── medication.ts
│       │   │   ├── icon-spec.ts
│       │   │   ├── schedule.ts
│       │   │   ├── reminder.ts
│       │   │   └── global-catalog.ts
│       │   ├── schemas/
│       │   │   ├── auth.schema.ts
│       │   │   ├── medication.schema.ts
│       │   │   └── schedule.schema.ts
│       │   └── locales/
│       │       ├── en.json
│       │       └── he.json
│       └── package.json
│
├── pnpm-workspace.yaml
├── turbo.json
├── package.json                               # Root scripts: dev:backend, dev:mobile, dev:web, test, lint
├── .eslintrc.js
├── .prettierrc
└── .npmrc                                     # shamefully-hoist=true
```

**Structure Decision**: Monorepo with `apps/` and `packages/` workspaces. One shared package (`@primecarehuib/shared`) exports types and Zod schemas used by both backend (DTO validation) and mobile (form validation), maximizing code sharing without platform-specific dependencies leaking into the shared layer.

---

## Complexity Tracking

No constitution violations. No justification required.

---

## Implementation Phases

> These phases are ordered by dependency — each phase unblocks the next. Within a phase, tasks can often be parallelized.

---

### Phase A: Monorepo Scaffold

**Goal**: Working monorepo with all three workspaces installable, type-checkable, and runnable. No features yet.

1. Initialize `pnpm-workspace.yaml`, root `package.json`, `.npmrc`, `turbo.json`.
2. Create `packages/shared`: `package.json` with `@primecarehuib/shared`, TypeScript config, placeholder exports for all types and Zod schemas.
3. Create `apps/backend`: NestJS app with `AppModule`, health check (`GET /api/v1/health`), `ConfigModule`, `DrizzleModule` (connected to PostgreSQL), and empty placeholder modules for auth/users/medications/global-catalog/schedules/reminders/admin.
4. Create `apps/mobile`: Expo managed app with Expo Router, NativeWind, react-native-svg installed, `(auth)` and `(app)` route groups with placeholder screens, and the shared package linked.
5. Add root scripts: `dev:backend`, `dev:mobile`, `dev:web`, `test`, `lint`, `format`.
6. Add `.env.example` files for both apps.
7. Add root `README.md`.

**Done when**: `pnpm install && pnpm dev:backend` starts and `GET /api/v1/health` returns 200; `pnpm dev:web` opens a blank Expo web app.

---

### Phase B: Database Schema & Migrations

**Goal**: All seven tables exist in PostgreSQL; Drizzle schema is the authoritative definition.

1. Define all tables in `apps/backend/src/db/schema.ts`: `users`, `medications`, `global_medications`, `global_submissions`, `schedules`, `reminders`, `password_reset_tokens`.
2. Define all enums (`role`, `medication_type`, `medication_shape`, `global_status`, `schedule_pattern_type`, `reminder_status`, `submission_status`).
3. Define all indexes and the partial unique index on `global_submissions`.
4. Run `drizzle-kit generate` → commit migration SQL.
5. Write `db:seed` script that inserts an admin user from env vars.

**Done when**: `pnpm --filter backend db:migrate && pnpm --filter backend db:seed` completes without error; Drizzle Studio shows all tables with correct columns.

---

### Phase C: Shared Types & Schemas

**Goal**: `@primecarehuib/shared` exports all TypeScript interfaces and Zod schemas consumed by backend DTOs and mobile forms.

Types to export: `User`, `Medication`, `IconSpec`, `Schedule`, `Reminder`, `GlobalMedication`, `GlobalSubmission`.

Zod schemas to export:
- `RegisterSchema`, `LoginSchema`, `ResetPasswordSchema`
- `CreateMedicationSchema`, `UpdateMedicationSchema`
- `CreateScheduleSchema`, `UpdateScheduleSchema`
- `UpdateProfileSchema`

`iconSpec` derivation: pure function `deriveIconSpec(medication): IconSpec` exported from shared — used server-side to compute and store the icon spec, and client-side for the live preview.

**Done when**: `pnpm --filter shared build` succeeds; backend and mobile can import types without errors.

---

### Phase D: Auth API

**Goal**: Full authentication flow working end-to-end.

1. `UsersModule`: `UserService` with `findByEmail`, `findById`, `create`, `updateRefreshToken`, `updateProfile`.
2. `AuthModule`: `AuthService` with `register`, `login`, `logout`, `refresh`, `forgotPassword`, `resetPassword`.
3. JWT strategies: `JwtAccessStrategy` (Bearer header), `JwtRefreshStrategy` (cookie on web, body on native).
4. `RolesGuard` + `@Roles('admin')` decorator.
5. `AuthController`: all endpoints from `contracts/api.md` Auth section.
6. Rate limiting on login and forgot-password (max 5 req/min per IP).
7. Email service (`MailModule`) with password reset template.

**Done when**: All auth endpoint acceptance scenarios from User Story 1 pass via API tests.

---

### Phase E: Medication CRUD API

**Goal**: Private medication catalog fully functional via REST.

1. `MedicationsModule` with `MedicationsService` and `MedicationsController`.
2. `iconSpec` derivation in `icon-spec.util.ts` — called on every create/update, result stored in `medications.icon_spec`.
3. All CRUD endpoints: GET list, POST create, GET detail (with schedules), PATCH update, DELETE (cascade to schedules + cancel reminders + withdraw submission).
4. User ownership guard on every endpoint.
5. Global submission endpoints: POST `/medications/:id/submit-global`, DELETE `/medications/:id/withdraw-global`.

**Done when**: All acceptance scenarios from User Stories 2 and 2b pass via API tests; duplicate submission is blocked with a 400.

---

### Phase F: Global Catalog API

**Goal**: Admin approval workflow and global catalog search/import functional.

1. `GlobalCatalogModule` with `GlobalCatalogService`.
2. `GET /global-medications?q=...` — ILIKE search on `name`, returns only `is_active = true` entries.
3. `POST /global-medications/:id/import` — copies global entry fields into a new private `medications` row.
4. `AdminModule` with `AdminController` (admin role required):
   - `GET /admin/submissions` with status filter.
   - `POST /admin/submissions/:id/approve` — creates `global_medications` row, updates `global_submissions.status`, updates `medications.global_status`, sends approval email to submitter.
   - `POST /admin/submissions/:id/reject` — updates status, sends rejection email with reason.
   - `DELETE /admin/global-medications/:id` — soft delete.

**Done when**: User Story 2c and 2d acceptance scenarios pass via API tests; non-admin users receive 403 on admin endpoints.

---

### Phase G: Schedules API

**Goal**: Schedule CRUD functional with pattern validation and human-readable description generation.

1. `SchedulesModule` with `SchedulesService` and `SchedulesController`.
2. Pattern validation per `data-model.md` rules.
3. `humanReadable` string generation (pure function, exported from shared for reuse in mobile):
   - `specific_times`: "Every day at HH:MM and HH:MM"
   - `interval`: "Every N hours"
   - `days_of_week`: "Monday, Wednesday, Friday at HH:MM"
4. Endpoints: POST create, PATCH update, DELETE (cancel pending reminders).

**Done when**: User Story 3 acceptance scenarios pass via API tests.

---

### Phase H: Reminders Worker & API

**Goal**: Background worker generates reminders; upcoming reminders endpoint works.

1. `RemindersModule` with `RemindersWorker` (`@Cron('*/10 * * * *')`):
   - Fetch all active schedules.
   - For each schedule, compute next reminder times within the next 30-minute window using the schedule's timezone.
   - Upsert `reminders` rows (unique on `(schedule_id, scheduled_at)`).
   - For pending reminders whose `scheduled_at <= now`, trigger email send and set `status = sent`.
   - Delete expired `password_reset_tokens` (piggyback cleanup).
2. `GET /reminders` endpoint with `from`/`to` query params.
3. Email reminder template (medication name, dosage, constraints, icon spec description).

**Done when**: User Story 4 and 5 acceptance scenarios pass; cron runs and produces correct reminders for a test schedule.

---

### Phase I: Mobile App — Auth & Navigation

**Goal**: Auth screens working; protected routes guard non-authenticated users.

1. `(auth)/_layout.tsx`: Stack navigator for login/signup/reset-password.
2. `login.tsx`, `signup.tsx`, `reset-password.tsx` screens with NativeWind styling.
3. `auth.store.ts`: access token in-memory; refresh token in `expo-secure-store`; auto-refresh on 401.
4. `(app)/_layout.tsx`: Auth guard — redirect to `/login` if no valid token.
5. `index.tsx` (landing page): public, shows product description and CTA buttons; redirects to `/medications` if already authenticated.

**Done when**: User Story 1 acceptance scenarios pass on web and native simulator; unauthenticated navigation to `/medications` redirects to login.

---

### Phase J: Mobile App — Medication Screens

**Goal**: Medication list, detail, create/edit screens with live PillIcon preview.

1. `PillIcon` component (components/PillIcon/):
   - Input: `IconSpec`
   - `RoundPill.tsx`, `OvalPill.tsx`, `CapsulePill.tsx`, `Syringe.tsx` using react-native-svg primitives.
   - Renders N copies for `units > 1`.
2. `MedicationForm` component: all fields (name, type, shape, color, size, units, constraints, notes) + live PillIcon preview (calls `deriveIconSpec` from shared on every change).
3. `medications/index.tsx`: list view with PillIcon mini-preview per row.
4. `medications/[id]/index.tsx`: detail view — full properties, PillIcon, schedule list, edit/delete buttons, "Share with community" toggle.
5. `medications/new.tsx` and `medications/[id]/edit.tsx`: form screens.
6. Global catalog search modal accessible from the "Add Medication" screen.

**Done when**: User Story 2, 2b, 2c acceptance scenarios work end-to-end on web and native; PillIcon visually matches the icon spec.

---

### Phase K: Mobile App — Schedule Screens

**Goal**: Schedule create/edit screens with human-readable description and visual preview.

1. `ScheduleForm` component: pattern type selector, times/interval/days-of-week pickers, live human-readable description below the form.
2. Visual preview of pill icons for the scheduled medication (reuses PillIcon).
3. `medications/[id]/schedules/new.tsx` and `[sid]/edit.tsx`.

**Done when**: User Story 3 acceptance scenarios work end-to-end.

---

### Phase L: Mobile App — Reminders & Admin Screens

**Goal**: Reminders list and admin panel screens.

1. `reminders.tsx`: chronologically sorted list; each entry shows PillIcon, medication name, dosage, constraints, scheduled time.
2. `admin/approvals.tsx`: admin-only screen listing pending submissions with full details and approve/reject actions (admin role check; redirect non-admins).

**Done when**: User Story 4 and 2d acceptance scenarios work on web and native.

---

### Phase M: Internationalization

**Goal**: All UI strings are in translation files; English is complete; Hebrew skeleton exists.

1. `en.json` filled with all user-facing strings.
2. `he.json` with the same keys and placeholder values (to be translated later).
3. Both apps initialized with `react-i18next`.
4. No hardcoded user-visible strings in any component.

**Done when**: Switching the device/browser locale to Hebrew shows placeholder keys correctly; no hardcoded English strings remain in component code.

---

### Phase N: Tests & Quality

**Goal**: Core logic has unit tests; critical paths have integration tests; linting and formatting pass.

**Backend unit tests** (Vitest):
- `icon-spec.util.test.ts` — all shape/injection combinations
- `humanReadable.util.test.ts` — all three pattern types + edge cases
- `reminders.worker.test.ts` — schedule → reminder time computation (timezone-correct)

**Backend integration tests** (Vitest + supertest):
- Auth flow: register → login → refresh → logout
- Medication CRUD ownership isolation (user A cannot access user B's medications)
- Global catalog submission → admin approval → search result appears
- Admin rejection → submitter email sent

**Mobile snapshot tests** (Jest):
- `PillIcon` snapshots for each shape and injection
- `MedicationForm` renders without errors

**Done when**: `pnpm test` passes; `pnpm lint` reports no errors; `pnpm format --check` passes.

---

## Key Design Decisions

| Decision | Choice | Reason |
|----------|--------|--------|
| Web output mode | `static` (MVP) | Simpler deployment; switch to `server` for SSR later |
| Refresh token storage (web) | httpOnly cookie | XSS protection |
| Refresh token storage (native) | expo-secure-store | Keychain/Keystore backed |
| `iconSpec` computation | Server-side only | Clients never trust input; single source of truth |
| Global entry edits | Independent of private copies | Imports are snapshots; users own their copy |
| Admin panel | Web-only for MVP | Reduced native development scope |
| Cron frequency | Every 10 minutes | Balance between timeliness and DB load |
| Reminder deduplication | Unique `(schedule_id, scheduled_at)` | Idempotent worker safe to re-run |
