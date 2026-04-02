# Tasks: PrimeCareHub — Cross-Platform Medication Scheduler SaaS (Local MVP)

**Input**: Design documents from `/specs/001-medication-scheduler-saas/`
**Goal**: A fully runnable local MVP — backend API on `:3000`, mobile+web on `:8081`, PostgreSQL database
**Scope**: Auth · Private Medications + PillIcon · Schedules · Reminders list · Global Catalog + Admin Approval
**Deferred**: Email sending (console.log for MVP) · Push notifications · Hebrew translations · Comprehensive tests

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel with other [P] tasks in same phase (different files, no conflicts)
- **[Story]**: Maps to user story from spec.md (US1 = Account & Auth, US2 = Medications, US2b = Global Submit, US2c = Global Import, US2d = Admin Approval, US3 = Schedules, US4 = Reminders, US6 = Landing Page)
- All file paths are relative to repo root

---

## Phase 1: Monorepo Scaffold

**Purpose**: Create the repo skeleton — three workspaces installable, type-checkable, and servers startable. No feature logic yet.

- [x] T001 Create root `pnpm-workspace.yaml` listing `apps/*` and `packages/*`
- [x] T002 Create root `package.json` with workspace scripts: `dev:backend`, `dev:mobile`, `dev:web`, `test`, `lint`, `format` (using `pnpm --filter` and `turbo run`)
- [x] T003 Create root `.npmrc` with `shamefully-hoist=true` and `strict-peer-dependencies=false`
- [x] T004 Create root `turbo.json` with pipeline for `build`, `test`, `lint`, `format` tasks with correct `dependsOn` and `outputs`
- [x] T005 Create root `.eslintrc.js` with TypeScript rules shared across all workspaces
- [x] T006 Create root `.prettierrc` with `semi: true`, `singleQuote: true`, `trailingComma: 'all'`, `printWidth: 100`
- [x] T007 [P] Create `packages/shared/package.json` with name `@primecarehuib/shared`, `main`, `types`, and `exports` fields pointing to `src/index.ts`
- [x] T007b [P] Create `packages/shared/tsconfig.json` extending root tsconfig; create `packages/shared/src/index.ts` with empty barrel export
- [x] T008 [P] Create `apps/backend/package.json` with NestJS v10 dependencies: `@nestjs/core`, `@nestjs/common`, `@nestjs/platform-express`, `@nestjs/config`, `@nestjs/jwt`, `@nestjs/passport`, `@nestjs/schedule`, `@nestjs/throttler`, `passport`, `passport-jwt`, `bcrypt`, `nodemailer`, `drizzle-orm`, `pg`, `class-validator`, `class-transformer`, `zod`, `@primecarehuib/shared: workspace:*`; devDeps: `drizzle-kit`, `@nestjs/testing`, `vitest`, `supertest`, `@types/*`
- [x] T008b [P] Create `apps/backend/tsconfig.json` with `"emitDecoratorMetadata": true`, `"experimentalDecorators": true`; create `apps/backend/nest-cli.json`
- [x] T008c Create `apps/backend/src/main.ts` with NestJS bootstrap, global `ValidationPipe` with `whitelist: true, forbidNonWhitelisted: true`, CORS enabled for `localhost:8081`, prefix `/api/v1`
- [x] T008d Create `apps/backend/src/app.module.ts` importing `ConfigModule.forRoot({ isGlobal: true })` and a placeholder `HealthModule`
- [x] T008e Create `apps/backend/src/modules/health/health.controller.ts` with `GET /health` returning `{ status: 'ok', timestamp: new Date().toISOString() }`; wire into `AppModule`
- [x] T008f Create `apps/backend/.env.example` with all variables from `quickstart.md` (DATABASE_URL, JWT secrets, MAIL_*, ADMIN_SEED_*, PORT)
- [x] T009 [P] Create `apps/mobile/package.json` with Expo SDK 53 dependencies: `expo`, `expo-router`, `expo-secure-store`, `expo-localization`, `react-native-svg`, `nativewind`, `react-i18next`, `i18next`, `@primecarehuib/shared: workspace:*`
- [x] T009b Create `apps/mobile/app.json` with `expo.web.bundler: "metro"`, `expo.web.output: "static"`, `expo.plugins: ["expo-router"]`, `expo.scheme: "primecarehuib"`
- [x] T009c Create `apps/mobile/metro.config.js` using `withNativeWind` from `nativewind/metro` wrapping `getDefaultConfig()`
- [x] T009d Create `apps/mobile/babel.config.js` with `babel-preset-expo` and `nativewind/babel` plugin
- [x] T009e Create `apps/mobile/tailwind.config.js` with `content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"]` and NativeWind preset
- [x] T009f Create `apps/mobile/.env.example` with `EXPO_PUBLIC_API_URL=http://localhost:3000/api/v1`
- [x] T010 Create root `tsconfig.json` base config with `strict: true`, `paths` for `@primecarehuib/shared`
- [x] T011 Run `pnpm install` to verify workspace links resolve without errors — fix any peer dep conflicts

**Checkpoint**: `pnpm --filter backend start:dev` shows NestJS boot log; `GET http://localhost:3000/api/v1/health` returns 200; `pnpm dev:web` opens Expo web in browser.

---

## Phase 2: Database Schema + Shared Types (Foundational — Blocks All User Stories)

**Purpose**: All 7 database tables created; TypeScript types and Zod schemas shared across apps. Nothing can be implemented without this.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [x] T012 Create `apps/backend/src/db/schema.ts` — define Drizzle enum types: `userRoleEnum` (user/admin), `medicationTypeEnum` (pill/injection/liquid/other), `medicationShapeEnum` (round/oval/capsule/tablet/other), `globalStatusEnum` (private/pending/approved), `schedulePatternEnum` (specific_times/interval/days_of_week), `reminderStatusEnum` (pending/sent/cancelled), `submissionStatusEnum` (pending/approved/rejected/withdrawn)
- [x] T013 Add `users` table to `apps/backend/src/db/schema.ts`: all columns from data-model.md including `id uuid PK`, `email varchar(255) unique`, `password_hash text`, `role userRoleEnum default 'user'`, `timezone varchar(64) default 'UTC'`, `language varchar(10) default 'en'`, `email_notifications boolean default true`, `refresh_token_hash text nullable`, `refresh_token_expires_at timestamptz nullable`, `created_at`, `updated_at`
- [x] T014 [P] Add `medications` table to `apps/backend/src/db/schema.ts`: `id`, `user_id FK→users`, `name`, `type`, `shape nullable`, `color`, `size_label`, `units_per_dose smallint`, `constraints jsonb default []`, `no_eat_hours_after smallint nullable`, `notes text nullable`, `icon_spec jsonb`, `global_status globalStatusEnum default 'private'`, `created_at`, `updated_at`
- [x] T015 [P] Add `global_medications` table to `apps/backend/src/db/schema.ts`: all columns from data-model.md including `source_medication_id FK nullable`, `submitted_by_user_id FK nullable`, `approved_by_user_id FK`, `approved_at`, `is_active boolean default true`, full medication fields snapshot, `created_at`, `updated_at`
- [x] T016 [P] Add `global_submissions` table with partial unique index `UNIQUE (medication_id) WHERE status = 'pending'`; add `schedules` table with `pattern_type`, `times_of_day jsonb nullable`, `interval_hours smallint nullable`, `days_of_week jsonb nullable`, `timezone`, `is_active boolean default true`
- [x] T017 [P] Add `reminders` table with `UNIQUE (schedule_id, scheduled_at)` constraint; add `password_reset_tokens` table — both as specified in data-model.md
- [x] T018 Create `apps/backend/src/db/drizzle.module.ts` that provides a `'DRIZZLE'` injection token using `drizzle(pool, { schema })` where `pool = new Pool({ connectionString: configService.get('DATABASE_URL') })`
- [x] T019 Create `apps/backend/drizzle.config.ts` for `drizzle-kit` pointing at `src/db/schema.ts` and `migrations/` folder; add scripts `db:generate`, `db:migrate`, `db:studio` to `apps/backend/package.json`
- [x] T020 Add `DrizzleModule` to `AppModule`; run `pnpm --filter backend db:generate` to produce initial migration SQL file in `apps/backend/migrations/`
- [x] T021 Create `apps/backend/src/db/seed.ts` script that inserts an admin user from `ADMIN_SEED_EMAIL` + `ADMIN_SEED_PASSWORD` env vars (bcrypt hash, role='admin') using an upsert; add `db:seed` script to `package.json`
- [x] T022 [P] Create `packages/shared/src/types/user.ts` — export `User`, `UserRole`, `UpdateProfileDto` interfaces
- [x] T022b [P] Create `packages/shared/src/types/icon-spec.ts` — export `IconSpec` interface: `{ shape, color, sizeLabel, units, isInjection }`
- [x] T022c [P] Create `packages/shared/src/types/medication.ts` — export `Medication`, `MedicationConstraint`, `GlobalStatus` types referencing `IconSpec`
- [x] T022d [P] Create `packages/shared/src/types/schedule.ts` — export `Schedule`, `SchedulePattern`, `SchedulePatternType` types
- [x] T022e [P] Create `packages/shared/src/types/reminder.ts` — export `Reminder`, `ReminderStatus` types with `iconSpecSnapshot` field
- [x] T022f [P] Create `packages/shared/src/types/global-catalog.ts` — export `GlobalMedication`, `GlobalSubmission`, `SubmissionStatus` types
- [x] T023 [P] Create `packages/shared/src/schemas/auth.schema.ts` — export `RegisterSchema`, `LoginSchema`, `ForgotPasswordSchema`, `ResetPasswordSchema` as Zod schemas + inferred types
- [x] T023b [P] Create `packages/shared/src/schemas/medication.schema.ts` — export `CreateMedicationSchema`, `UpdateMedicationSchema` Zod schemas validating all fields from data-model.md (including `units_per_dose` between 1–99)
- [x] T023c [P] Create `packages/shared/src/schemas/schedule.schema.ts` — export `CreateScheduleSchema`, `UpdateScheduleSchema` with conditional validation per `patternType` (specific_times: times array required; interval: intervalHours 1–24; days_of_week: days array + one time required)
- [x] T024 Create `packages/shared/src/utils/icon-spec.ts` — export pure function `deriveIconSpec(medication): IconSpec` that maps medication `type`, `shape`, `color`, `sizeLabel`, `unitsPerDose` to an `IconSpec` object; export `humanReadableSchedule(schedule): string` for all three pattern types
- [x] T025 Update `packages/shared/src/index.ts` to barrel-export all types, schemas, and utils; run `pnpm --filter shared build` to verify

**Checkpoint**: `pnpm --filter backend db:migrate && pnpm --filter backend db:seed` succeeds; Drizzle Studio shows all 7 tables; `pnpm --filter shared build` passes with no TypeScript errors.

---

## Phase 3: User Story 1 — Account Creation & Login (Priority: P1) 🎯 MVP Start

**Goal**: Full auth flow — register, login, logout, refresh, forgot/reset password — working end-to-end via API.

**Independent Test**: `POST /api/v1/auth/register` with valid email+password → 201 with accessToken; `POST /api/v1/auth/login` → 200; `POST /api/v1/auth/logout` → 204; `GET /api/v1/users/me` with expired token after refresh → still 200.

### Backend — Auth Module

- [x] T026 [US1] Create `apps/backend/src/modules/users/users.module.ts` and `users.service.ts` with methods: `findByEmail(email)`, `findById(id)`, `create(dto)`, `updateRefreshToken(userId, hash, expiresAt)`, `clearRefreshToken(userId)`, `updateProfile(userId, dto)` — all using the injected `DRIZZLE` client
- [x] T027 [US1] Create `apps/backend/src/modules/auth/strategies/jwt-access.strategy.ts` — `PassportStrategy(Strategy, 'jwt-access')` extracting Bearer token, verifying with `JWT_ACCESS_SECRET`, returning `{ userId, email, role }`
- [x] T027b [US1] Create `apps/backend/src/modules/auth/strategies/jwt-refresh.strategy.ts` — `PassportStrategy(Strategy, 'jwt-refresh')` extracting from cookie (`refresh_token`) or request body (`refreshToken`), verifying with `JWT_REFRESH_SECRET`
- [x] T027c [US1] Create `apps/backend/src/modules/auth/guards/jwt-auth.guard.ts` (extends `AuthGuard('jwt-access')`); create `apps/backend/src/modules/auth/guards/roles.guard.ts` checking `@Roles()` decorator against `req.user.role`
- [x] T027d [US1] Create `apps/backend/src/common/decorators/roles.decorator.ts` (`@Roles(...roles: string[])`) and `apps/backend/src/common/decorators/current-user.decorator.ts` (`@CurrentUser()` extracts `req.user`)
- [x] T028 [US1] Create `apps/backend/src/modules/auth/auth.service.ts` implementing: `register(dto)` — hash password with bcrypt cost 12, create user, issue tokens; `login(dto)` — verify password, issue tokens; `logout(userId)` — clear refresh token; `refresh(userId, rawToken)` — validate hash against stored, rotate tokens; `forgotPassword(email)` — create `password_reset_tokens` row, log reset URL to console (no real email for MVP); `resetPassword(token, newPassword)` — verify token hash, check expiry, update password
- [x] T028b [US1] Create `apps/backend/src/modules/auth/auth.service.ts` private helpers: `issueTokens(userId, email, role)` returning `{ accessToken, refreshToken }`; store SHA-256 hash of refresh token in `users.refresh_token_hash`
- [x] T029 [US1] Create `apps/backend/src/modules/auth/auth.controller.ts` with all endpoints from `contracts/api.md` Auth section: `POST /register`, `POST /login`, `POST /logout`, `POST /refresh`, `POST /forgot-password`, `POST /reset-password`; apply `ThrottlerGuard` to login and forgot-password (5 req/min)
- [x] T030 [US1] Create `apps/backend/src/modules/users/users.controller.ts` with `GET /users/me` and `PATCH /users/me`; protect both with `JwtAuthGuard`; validate PATCH body with `UpdateProfileDto` (class-validator)
- [x] T031 [US1] Create `apps/backend/src/modules/auth/auth.module.ts` and `apps/backend/src/modules/users/users.module.ts`; wire both into `AppModule`; add `ThrottlerModule` with `ttl: 60, limit: 100` globally

### Mobile — Auth Screens

- [x] T032 [US1] Create `apps/mobile/services/api.ts` — typed fetch wrapper with base URL from `EXPO_PUBLIC_API_URL`, auto-attaches `Authorization: Bearer <accessToken>` header, retries once on 401 by calling `/auth/refresh`, uses `expo-secure-store` to persist refresh token on native
- [x] T033 [US1] Create `apps/mobile/store/auth.store.ts` — in-memory access token state (React context or Zustand); `login(accessToken, refreshToken)`, `logout()`, `getAccessToken()` functions; refresh token stored in `expo-secure-store` (key: `refresh_token`)
- [x] T034 [US1] Create `apps/mobile/app/(auth)/_layout.tsx` — Stack layout for auth screens; redirect to `/(app)/medications` if already authenticated
- [x] T034b [US1] Create `apps/mobile/app/(auth)/login.tsx` — email + password form with NativeWind styling; on submit call `POST /auth/login`; store tokens; navigate to `/(app)/medications`; show error message on failure
- [x] T034c [US1] Create `apps/mobile/app/(auth)/signup.tsx` — email, password, timezone picker, language selector; call `POST /auth/register`; same post-login navigation
- [x] T034d [US1] Create `apps/mobile/app/(auth)/reset-password.tsx` — email input for forgot-password flow; on submit show "Check your email" message (console log for MVP)
- [x] T035 [US1] Create `apps/mobile/app/(app)/_layout.tsx` — auth guard: if no access token, redirect to `/(auth)/login`; provides tab navigator or stack for protected screens
- [x] T035b [US1] Create `apps/mobile/app/index.tsx` — landing page: product name, tagline, feature highlights, "Sign Up" and "Log In" buttons; if authenticated, redirect to `/(app)/medications`

**Checkpoint**: Open web app → see landing page → click Sign Up → fill form → land on medications list (empty state); login with same credentials works; `GET /api/v1/users/me` returns user profile.

---

## Phase 4: User Story 2 — Medication Catalog (Priority: P2)

**Goal**: Private medication CRUD with live PillIcon preview — the core data foundation.

**Independent Test**: Create a medication (round, white, small, 2 units), verify it appears in the list with a visual icon; edit the color; delete it — all without touching schedules.

### Backend — Medications Module

- [ ] T036 [P] [US2] Create `apps/backend/src/common/utils/icon-spec.util.ts` — import `deriveIconSpec` from `@primecarehuib/shared` and re-export; this is called on every medication create/update
- [ ] T037 [US2] Create `apps/backend/src/modules/medications/medications.service.ts` with: `findAll(userId)`, `findOne(userId, id)` (throws 404 if not owned), `create(userId, dto)` (derives and stores iconSpec), `update(userId, id, dto)` (re-derives iconSpec on every update), `delete(userId, id)` (cascades via FK: schedules delete → reminders cancel; also calls withdrawGlobalSubmission if pending)
- [ ] T038 [US2] Create `apps/backend/src/modules/medications/medications.controller.ts` with endpoints from `contracts/api.md` Medications section: `GET /medications`, `POST /medications`, `GET /medications/:id`, `PATCH /medications/:id`, `DELETE /medications/:id`; all protected with `JwtAuthGuard`; validate with `CreateMedicationDto` / `UpdateMedicationDto` (class-validator DTOs wrapping shared Zod schemas)
- [ ] T039 [US2] Create `apps/backend/src/modules/medications/medications.module.ts`; wire into `AppModule`

### Mobile — PillIcon Component

- [ ] T040 [P] [US2] Create `apps/mobile/components/PillIcon/shapes/RoundPill.tsx` — renders `<Svg>` with `<Circle>` fill=color, appropriate radius for sizeLabel (small=10, medium=14, large=18 px radius)
- [ ] T040b [P] [US2] Create `apps/mobile/components/PillIcon/shapes/OvalPill.tsx` — renders `<Svg>` with `<Ellipse>` for oval, or a rounded `<Rect>` with full corner radius for capsule shape
- [ ] T040c [P] [US2] Create `apps/mobile/components/PillIcon/shapes/Syringe.tsx` — renders `<Svg>` with `<G>` composing: syringe barrel (`<Rect>` rounded), plunger (`<Rect>` narrow), needle (`<Rect>` very thin), fill=color
- [ ] T040d [P] [US2] Create `apps/mobile/components/PillIcon/shapes/TabletPill.tsx` — renders a `<Rect>` with slight corner radius and a center line (`<Line>`) indicating a scored tablet
- [ ] T041 [US2] Create `apps/mobile/components/PillIcon/PillIcon.tsx` — accepts `IconSpec` prop; if `isInjection` renders `<Syringe>`; else renders the matching shape component; if `units > 1` renders N copies in a row with 4px gap using `<View style={{ flexDirection: 'row', gap: 4 }}>` repeated units times; export size variants (sm=24px, md=40px, lg=64px) via `size` prop
- [ ] T041b [US2] Create `apps/mobile/components/PillIcon/index.ts` barrel export

### Mobile — Medication Screens

- [ ] T042 [US2] Create `apps/mobile/hooks/useMedications.ts` — typed hooks wrapping api.ts calls: `useMedicationList()`, `useMedication(id)`, `useCreateMedication()`, `useUpdateMedication()`, `useDeleteMedication()`; use React state or SWR-style pattern
- [ ] T043 [US2] Create `apps/mobile/components/MedicationForm/MedicationForm.tsx` — controlled form with fields: name (TextInput), type (picker: pill/injection/liquid/other), shape (picker, shown only when type=pill), color (TextInput), sizeLabel (picker: small/medium/large), unitsPerDose (numeric input 1-99), constraints (multi-select checkboxes), noEatHoursAfter (shown only when do_not_eat_after constraint checked), notes (TextInput multiline); calls `deriveIconSpec` from `@primecarehuib/shared` on every field change and renders live `<PillIcon size="lg">` preview below the form
- [ ] T044 [US2] Create `apps/mobile/app/(app)/medications/index.tsx` — fetch medication list; render FlatList with each row showing: `<PillIcon size="sm" spec={med.iconSpec} />`, medication name, type badge; "+" FAB navigates to `/medications/new`; empty state message "No medications yet — add your first one"
- [ ] T045 [US2] Create `apps/mobile/app/(app)/medications/new.tsx` — renders `<MedicationForm>` in create mode; on submit calls create API; on success navigates to `/medications/[id]`
- [ ] T046 [US2] Create `apps/mobile/app/(app)/medications/[id]/index.tsx` — medication detail screen: full properties, large `<PillIcon size="lg">`, schedule list (placeholder for now), Edit button, Delete button (with confirmation alert); "Share with community" toggle (shows pending status if already submitted)
- [ ] T047 [US2] Create `apps/mobile/app/(app)/medications/[id]/edit.tsx` — renders `<MedicationForm>` pre-populated; on submit calls update API; navigate back to detail screen

**Checkpoint**: Full medication CRUD works on web and native simulator; live PillIcon preview updates as shape/color/type changes in the form; different shapes (round/oval/capsule/injection) render distinctly.

---

## Phase 5: User Story 2b — Submit for Global Catalog (Priority: P2)

**Goal**: User can nominate a private medication for community review from the detail screen.

**Independent Test**: Toggle "Share with community" on a medication → detail screen shows "Pending approval" badge → toggle off → badge disappears.

- [ ] T048 [US2b] Add `POST /medications/:id/submit-global` and `DELETE /medications/:id/withdraw-global` endpoints to `apps/backend/src/modules/medications/medications.controller.ts`; implement in `medications.service.ts` — submit creates a `global_submissions` row and sets `medications.global_status = 'pending'`; withdraw sets status to 'withdrawn' and `global_status = 'private'`; block duplicate pending submissions (409 if one already exists for same medication)
- [ ] T049 [US2b] Update `apps/mobile/app/(app)/medications/[id]/index.tsx` — add "Share with community" Switch toggle below medication details; if `globalStatus = 'pending'` show a "Pending approval" badge (yellow indicator); if `globalStatus = 'approved'` show "In global catalog" badge (green); on toggle on: call submit API; on toggle off: call withdraw API; optimistic UI update

**Checkpoint**: Submit toggles medication status to pending in the DB; withdraw reverts it; duplicate submission returns 400.

---

## Phase 6: User Story 2d — Admin Approval Panel (Priority: P4)

**Goal**: Admin can approve or reject pending global submissions via the admin panel.

**Independent Test**: Log in as admin → open `/admin/approvals` → see pending submission → approve it → verify it disappears from pending list and appears in global catalog.

### Backend — Admin + Global Catalog Modules

- [ ] T050 [US2d] Create `apps/backend/src/modules/global-catalog/global-catalog.service.ts` with: `getPendingSubmissions(limit, offset)`, `approveSubmission(submissionId, adminUserId)` — creates `global_medications` row from medication snapshot, updates `global_submissions.status = 'approved'`, updates `medications.global_status = 'approved'`, logs approval email to console; `rejectSubmission(submissionId, reason, adminUserId)` — updates status = 'rejected', sets `medications.global_status = 'private'`, logs rejection email to console
- [ ] T051 [US2d] Create `apps/backend/src/modules/global-catalog/global-catalog.service.ts` additional methods: `searchGlobalMedications(q, limit, offset)` — ILIKE search on `name` where `is_active = true`; `importGlobalMedication(globalMedId, userId)` — copies fields from `global_medications` into a new `medications` row with `global_status = 'private'`; `removeFromGlobalCatalog(globalMedId)` — sets `is_active = false`
- [ ] T052 [US2d] Create `apps/backend/src/modules/admin/admin.controller.ts` with endpoints: `GET /admin/submissions`, `POST /admin/submissions/:id/approve`, `POST /admin/submissions/:id/reject`, `DELETE /admin/global-medications/:id`; protect all with `JwtAuthGuard` + `RolesGuard` (role='admin'); wire `AdminModule` and `GlobalCatalogModule` into `AppModule`
- [ ] T053 [US2d] Add public endpoint to `GlobalCatalogController`: `GET /global-medications?q=...` and `POST /global-medications/:id/import`; create `apps/backend/src/modules/global-catalog/global-catalog.controller.ts`; both protected with `JwtAuthGuard`

### Mobile — Admin Screen

- [ ] T054 [US2d] Create `apps/mobile/app/admin/approvals.tsx` — fetch pending submissions from `GET /admin/submissions`; render list with medication name, type, `<PillIcon>`, submitter email, submitted date; "Approve" and "Reject" buttons per row; Reject shows a modal with optional reason input; non-admin users are redirected (check `user.role !== 'admin'` and push to medications list)

**Checkpoint**: Login as admin → `/admin/approvals` shows seeded test submission → approve → submission disappears from list.

---

## Phase 7: User Story 2c — Discover & Import Global Medications (Priority: P3)

**Goal**: User can search the global catalog and import a medication in one tap.

**Independent Test**: With at least one approved global medication, open "Add Medication" → tap "Search global catalog" → search by name → tap "Use this medication" → see pre-filled form → save → medication appears in private list.

- [ ] T055 [US2c] Create `apps/mobile/components/GlobalCatalogSearch/GlobalCatalogSearch.tsx` — modal or bottom sheet with a TextInput that debounces 300ms and calls `GET /global-medications?q=...`; renders results list showing name, type, `<PillIcon size="sm">`; "Use this medication" button calls import API and closes modal with the returned medication
- [ ] T056 [US2c] Update `apps/mobile/app/(app)/medications/new.tsx` — add "Search global catalog" button at top; on tap opens `<GlobalCatalogSearch>` modal; on import success, pre-populate the `<MedicationForm>` with the imported medication's fields (user can still edit before saving their own copy)

**Checkpoint**: Import a global medication → private copy created → appears in medications list → user can edit the copy without affecting the global entry.

---

## Phase 8: User Story 3 — Schedule Management (Priority: P5)

**Goal**: Users can create, edit, and delete schedules for their medications. Each schedule shows a human-readable description.

**Independent Test**: Open a medication → "Add Schedule" → choose "specific times" → enter 08:00 and 20:00 → see summary "Every day at 08:00 and 20:00" → save → schedule appears on detail screen.

### Backend — Schedules Module

- [ ] T057 [US3] Create `apps/backend/src/modules/schedules/schedules.service.ts` with: `create(userId, medicationId, dto)` — validates pattern rules (see data-model.md), injects user's timezone from their profile, stores schedule; `findAllForMedication(userId, medicationId)` including `humanReadable` field computed from `humanReadableSchedule()` util; `update(userId, medicationId, scheduleId, dto)` re-validates; `delete(userId, medicationId, scheduleId)` sets all pending reminders for this schedule to 'cancelled'
- [ ] T058 [US3] Create `apps/backend/src/modules/schedules/schedules.controller.ts` with endpoints from `contracts/api.md` Schedules section: `POST /medications/:medicationId/schedules`, `PATCH /medications/:medicationId/schedules/:scheduleId`, `DELETE /medications/:medicationId/schedules/:scheduleId`; protect with `JwtAuthGuard`; wire `SchedulesModule` into `AppModule`
- [ ] T059 [US3] Update `GET /medications/:id` in `medications.service.ts` to JOIN and include schedules with `humanReadable` field in the response

### Mobile — Schedule Screens

- [ ] T060 [US3] Create `apps/mobile/components/ScheduleForm/ScheduleForm.tsx` — pattern type selector (radio: specific_times / interval / days_of_week); conditional inputs: time pickers for specific_times, numeric input for interval, day-of-week checkboxes + single time picker for days_of_week; live `humanReadableSchedule()` summary displayed below the form; shows `<PillIcon size="md">` of the associated medication
- [ ] T061 [US3] Create `apps/mobile/app/(app)/medications/[id]/schedules/new.tsx` — renders `<ScheduleForm>` in create mode; on submit calls create API; navigate back to medication detail; update schedule list
- [ ] T062 [US3] Create `apps/mobile/app/(app)/medications/[id]/schedules/[sid]/edit.tsx` — pre-populated `<ScheduleForm>`; on submit calls update API
- [ ] T063 [US3] Update `apps/mobile/app/(app)/medications/[id]/index.tsx` — render schedule list below medication properties; each row: humanReadable text + `<PillIcon size="sm">`; "Add Schedule" button navigating to schedules/new; swipe-to-delete or delete button per schedule row

**Checkpoint**: Full schedule CRUD via UI; human-readable description updates live as pattern inputs change; deleting a schedule removes it from the list immediately.

---

## Phase 9: User Story 4 — Upcoming Reminders (Priority: P6)

**Goal**: Background worker generates reminders every 10 minutes; reminders screen shows upcoming events with pill visuals.

**Independent Test**: Create a medication with a schedule 2 minutes in the future → wait for worker → open reminders screen → see the reminder listed with correct pill icon and time.

### Backend — Reminders Module

- [ ] T064 [US4] Create `apps/backend/src/modules/reminders/reminders.worker.ts` — `@Injectable()` service with `@Cron('*/10 * * * *')` method `generateUpcomingReminders()`: (1) fetch all active schedules with their medications and user timezones; (2) for each schedule, compute all occurrence datetimes in the next 30-minute window respecting the schedule's stored timezone; (3) for each computed datetime, upsert a `reminders` row (insert-ignore on unique `(schedule_id, scheduled_at)` conflict) with icon_spec_snapshot, dosage, constraints_snapshot from the medication; (4) for pending reminders where `scheduled_at <= now()`, log "REMINDER: [user email] - [medication name] at [time]" to console and set `status = 'sent'`; (5) delete expired `password_reset_tokens` as cleanup
- [ ] T065 [US4] Create timezone-aware schedule computation helper `apps/backend/src/modules/reminders/schedule.utils.ts` — `getNextOccurrences(schedule, fromUtc, toUtc): Date[]` that converts `fromUtc`/`toUtc` to the schedule's timezone, computes times within the window for each pattern type, and returns UTC Date objects
- [ ] T066 [US4] Create `apps/backend/src/modules/reminders/reminders.service.ts` with `getUpcomingReminders(userId, from, to)` — queries `reminders` table where `user_id = userId AND scheduled_at BETWEEN from AND to AND status = 'pending'` ordered by `scheduled_at ASC`
- [ ] T067 [US4] Create `apps/backend/src/modules/reminders/reminders.controller.ts` with `GET /reminders?from=...&to=...` (defaults to now/now+48h); protect with `JwtAuthGuard`; wire `RemindersModule` (with `ScheduleModule.forRoot()`) into `AppModule`

### Mobile — Reminders Screen

- [ ] T068 [US4] Create `apps/mobile/hooks/useReminders.ts` — fetches `GET /reminders` with `from=now&to=now+48h`; returns sorted list of reminders
- [ ] T069 [US4] Create `apps/mobile/app/(app)/reminders.tsx` — screen showing upcoming reminders FlatList: each card has scheduled time (formatted in user's timezone), `<PillIcon size="md" spec={reminder.iconSpecSnapshot}>`, medication name (bold), dosage ("Take 2 pills"), constraints ("With food"); empty state "No upcoming reminders in the next 48 hours"; add "Reminders" tab or nav link in the `(app)` layout

**Checkpoint**: Background worker cron log appears every 10 minutes in backend console; after creating a schedule for a near-future time, reminder appears in the reminders screen with the correct icon.

---

## Phase 10: Landing Page + Navigation Polish

**Purpose**: Complete the public-facing entry point and connect all screens into cohesive navigation.

- [ ] T070 [US6] Update `apps/mobile/app/index.tsx` — full landing page layout: hero section with product name and tagline ("Never miss a dose"), three feature highlights (Pill visuals, Smart scheduler, Multi-device), "Sign Up Free" primary CTA and "Log In" secondary link; NativeWind responsive styling (stacked on mobile, side-by-side on web wide breakpoint)
- [ ] T071 Add tab bar or drawer to `apps/mobile/app/(app)/_layout.tsx` with tabs: Medications (pill icon), Reminders (bell icon), Profile (user icon); Profile tab has a "Log Out" button calling `POST /auth/logout` and clearing stored tokens
- [ ] T072 Create `apps/mobile/app/(app)/profile.tsx` — shows user email, timezone, language, email-notifications toggle (PATCH /users/me on change)
- [ ] T073 Update `apps/mobile/services/api.ts` to handle network errors gracefully — show a toast or alert "Connection error. Check your server is running." when fetch fails; show offline banner if no network

---

## Phase 11: Developer Experience & Local Validation

**Purpose**: Make sure the full stack can be started, stopped, and tested from a fresh clone.

- [ ] T074 Create root `README.md` documenting: prerequisites, one-command startup (`pnpm install && cp apps/backend/.env.example apps/backend/.env && pnpm --filter backend db:migrate && pnpm --filter backend db:seed`), how to start each server, how to access the app (web: `localhost:8081`, API: `localhost:3000/api/v1`), admin credentials from seed
- [ ] T075 Add `docker-compose.yml` at repo root for PostgreSQL 16: service `db`, port 5432, env `POSTGRES_DB=primecarehuib`, `POSTGRES_PASSWORD=password`; add `docker:up` and `docker:down` scripts to root `package.json`
- [ ] T076 [P] Add `apps/backend/src/modules/health/health.controller.ts` — update health check to also verify DB connectivity (simple `SELECT 1` via Drizzle); return `{ status: 'ok', db: 'connected', timestamp }` or `{ status: 'degraded', db: 'error' }`
- [ ] T077 [P] Add global NestJS exception filter `apps/backend/src/common/filters/http-exception.filter.ts` that returns consistent `{ statusCode, message, error, path, timestamp }` for all errors including Drizzle constraint violations (map to 409) and not-found errors (404)
- [ ] T078 Write one smoke test `apps/backend/test/smoke.test.ts` using Vitest + supertest: start app, `GET /api/v1/health` returns 200, `POST /api/v1/auth/register` with test email returns 201, `GET /api/v1/medications` without token returns 401 — validates the full middleware stack is wired correctly; add `test:smoke` script

**Checkpoint**: Fresh clone → follow README → `pnpm dev:backend` + `pnpm dev:web` → open `localhost:8081` → sign up → add medication → create schedule → see reminder in list. Smoke test passes.

---

## Dependencies & Execution Order

### Phase Dependencies

```
Phase 1 (Scaffold) → Phase 2 (DB + Types) → All User Story Phases
Phase 3 (Auth) → Phase 4 (Medications) → Phase 5 (Submit Global)
Phase 6 (Admin) requires Phase 5 to have approved submissions to test
Phase 7 (Import) requires Phase 6 to create approved global medications
Phase 8 (Schedules) requires Phase 4 (Medications)
Phase 9 (Reminders) requires Phase 8 (Schedules)
Phase 10 (Polish) requires all feature phases
Phase 11 (DX) can be done in parallel with Phase 10
```

### User Story Dependencies

- **US1 (Auth)**: Depends only on Phase 1+2 — can start immediately after scaffold
- **US2 (Medications)**: Depends on US1 (needs auth guards and userId)
- **US2b (Submit Global)**: Depends on US2 (needs a medication to submit)
- **US2d (Admin)**: Depends on US2b (needs pending submissions)
- **US2c (Import)**: Depends on US2d (needs approved global medications)
- **US3 (Schedules)**: Depends on US2 (needs medicationId)
- **US4 (Reminders)**: Depends on US3 (needs schedules to generate from)

### Parallel Opportunities

Within Phase 1: T007, T007b, T008, T008b, T009, T009b (different files)
Within Phase 2: T014, T015, T016, T017 (different tables); T022–T023c (different type files)
Within Phase 4: T040, T040b, T040c, T040d (different shape components)
Backend tasks can proceed in parallel with mobile tasks once the API contract is defined

---

## Parallel Execution Examples

```bash
# Phase 4 — PillIcon shapes (all different files, no dependencies):
Task T040:  RoundPill.tsx
Task T040b: OvalPill.tsx
Task T040c: Syringe.tsx
Task T040d: TabletPill.tsx

# Phase 2 — Shared types (all different files):
Task T022:  types/user.ts
Task T022b: types/icon-spec.ts
Task T022c: types/medication.ts
Task T022d: types/schedule.ts
Task T022e: types/reminder.ts

# Phase 3 — After T028 completes, run in parallel:
Task T029: auth.controller.ts
Task T030: users.controller.ts
```

---

## Implementation Strategy

### Minimal Local MVP (Fastest Path to Running App)

Complete phases in this order for the fastest path to a working, clickable app:

1. **Phase 1** → Monorepo running
2. **Phase 2** → Database seeded, types ready
3. **Phase 3** → Login/signup working (stop and verify)
4. **Phase 4** → Add medications with live pill visuals (stop and verify)
5. **Phase 8** → Add schedules (stop and verify)
6. **Phase 9** → See reminders populate (stop and verify)
7. **Phase 10** → Landing page + navigation tabs

Then add global catalog (Phases 5, 6, 7) and DX polish (Phase 11).

### Incremental Delivery

Each phase checkpoint is a demo-able increment:
- After Phase 3: Functional auth on web — shareable demo link
- After Phase 4: Add medications + pill visual preview — core value prop visible
- After Phase 8+9: Full scheduler loop — real-world use case demonstrated

---

## Notes

- `[P]` tasks = different files, no conflicts — safe to implement simultaneously
- `iconSpec` is ALWAYS derived server-side in the backend; clients never send it directly
- For MVP, email sending logs to `console.log` instead of calling an SMTP server — set `MAIL_HOST=mock` in `.env`
- Admin account: created by `db:seed` using `ADMIN_SEED_EMAIL` and `ADMIN_SEED_PASSWORD` env vars
- `humanReadableSchedule()` is a pure function in `packages/shared` — reused in both backend responses and the mobile live preview
- `deriveIconSpec()` is a pure function in `packages/shared` — called in both backend (stored in DB) and mobile (live form preview)
- All timezone math in the reminders worker uses the `Intl` API (built into Node.js) — no extra timezone library needed for MVP
