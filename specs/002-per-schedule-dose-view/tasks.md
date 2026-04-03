# Tasks: Per-Schedule Dosage and Pills-by-Time View

**Input**: Design documents from `/specs/002-per-schedule-dose-view/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/api.md, quickstart.md

**Organization**: Tasks grouped by user story for independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: [US1], [US2], [US3]

---

## Phase 1: Setup (No changes — existing monorepo scaffold is intact)

No new project-level setup is required. The monorepo, tooling, and database connection are already established.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared type changes and DB migration that ALL user stories depend on. Must be complete before any US work begins.

**⚠️ CRITICAL**: User story work cannot begin until this phase is complete.

- [X] T001 Add `TimeSlot` interface (`{time: string, dosage: number}`) and `DailyDoseEntry` interface to `packages/shared/src/types/schedule.ts`; update `Schedule` interface to replace `timesOfDay: string[] | null` with `timeSlots: TimeSlot[] | null` and add `intervalDosage: number | null`
- [X] T002 Add `TimeSlotSchema = z.object({time: z.string().regex(...), dosage: z.number().positive().finite()})` to `packages/shared/src/schemas/schedule.schema.ts`; update `CreateScheduleSchema` discriminated union so `specific_times` and `days_of_week` variants use `timeSlots: z.array(TimeSlotSchema).min(1)` instead of `timesOfDay`; add `intervalDosage: z.number().positive().finite()` to the `interval` variant; update `UpdateScheduleSchema` accordingly; re-export updated `CreateScheduleDto` and `UpdateScheduleDto` types
- [X] T003 Update `humanReadableSchedule` util in `packages/shared/src/utils/icon-spec.ts` to accept `timeSlots: {time, dosage}[] | null` instead of `timesOfDay: string[] | null`; update output to include dosage, e.g. `"Daily at 8:00 AM (1 pill) and 8:00 PM (0.5 pill)"`; update `intervalHours` branch to include `intervalDosage` in output `"Every 8 hours (2 pills)"`
- [X] T004 In `apps/backend/src/db/schema.ts`: replace `timesOfDay: jsonb('times_of_day')` with `timeSlots: jsonb('time_slots')` (type `{time: string, dosage: number}[]`); add `intervalDosage: real('interval_dosage')` column to the `schedules` table definition
- [X] T005 Write migration `apps/backend/migrations/0001_schedule_time_slots.sql`: add `time_slots jsonb` and `interval_dosage real` columns; migrate existing rows by joining to `medications` for `units_per_dose`; drop `times_of_day` column; update `meta/_journal.json`

**Checkpoint**: Shared types compile, Zod schemas validate time-slot objects with dosage, migration script is ready to apply.

---

## Phase 3: User Story 1 — Set Dosage Per Schedule Time Slot (Priority: P1) 🎯 MVP

**Goal**: Backend stores per-slot dosage; schedule create/edit API accepts and returns `timeSlots` with dosage; schedule form in mobile shows a dosage input next to each time entry.

**Independent Test**: Apply the migration on a local DB, create a schedule via `POST /api/v1/medications/:id/schedules` with `{patternType: "specific_times", timeSlots: [{time: "08:00", dosage: 1}, {time: "20:00", dosage: 0.5}]}`, verify 201 response has both slots with correct dosages. Open the mobile schedule form, add two times with different dosages, save, and confirm the detail screen shows per-slot values.

### Implementation for User Story 1

- [ ] T006 [US1] Apply the Drizzle migration to the local dev database: `pnpm --filter backend db:migrate`; verify the `schedules` table has `time_slots` and `interval_dosage` columns and `times_of_day` is gone
- [X] T007 [US1] Update `apps/backend/src/modules/schedules/schedules.service.ts`: replace all references to `timesOfDay` with `timeSlots`; in `create()` set `values.timeSlots = dto.timeSlots` for `specific_times` and `days_of_week` patterns, set `values.intervalDosage = dto.intervalDosage` for `interval` pattern; update `update()` similarly; update `addHumanReadable()` to pass `timeSlots` and `intervalDosage` to the shared util
- [X] T008 [US1] Update `apps/backend/src/modules/reminders/schedule.utils.ts`: change return type to `{at: Date, dosage: number}[]`; read `schedule.timeSlots` instead of `timesOfDay`
- [X] T009 [US1] Update `apps/backend/src/modules/reminders/reminders.worker.ts` to use the updated `getNextOccurrences` return shape; build `dosageSummary` text from `dosage` value
- [X] T010 [US1] Update `apps/mobile/components/ScheduleForm/ScheduleForm.tsx`: add dosage `TextInput` next to each time slot; add interval dosage field; update `getDto()` to return `timeSlots`
- [X] T011 [US1] Update `apps/mobile/hooks/useSchedules.ts`: use `timeSlots` and `intervalDosage` instead of `timesOfDay`

**Checkpoint**: `POST /schedules` and `PATCH /schedules/:sid` accept and store per-slot dosage. Mobile form shows dosage inputs and saves correctly. Reminders worker generates correct `dosageSummary`.

---

## Phase 4: User Story 2 — Pills-by-Time Daily View (Priority: P2)

**Goal**: New `GET /schedules/today` backend endpoint computes today's doses from active schedules; new mobile "Today" tab (replacing existing reminders screen) shows medications grouped by time with pill icon and dosage.

**Independent Test**: With at least two medications having schedules, call `GET /api/v1/schedules/today`, verify the response is an array of `DailyDoseEntry` objects sorted by `scheduledTime`, each with correct `dosage` and `isPast`. Open the "Today" tab in the mobile app and see time groups with medication names, pill icons, and dosages.

### Implementation for User Story 2

- [X] T012 [US2] Add `getTodayDoses(userId)` method to `apps/backend/src/modules/schedules/schedules.service.ts`; computes today's doses from active schedules joined with medications
- [X] T013 [US2] Add `GET /schedules/today` route to `apps/backend/src/modules/schedules/schedules.controller.ts` (protected with `JwtAuthGuard`)
- [X] T014 [US2] Create `apps/mobile/hooks/useTodayDoses.ts`: calls `GET /api/v1/schedules/today`; returns `{ data: DailyDoseEntry[], loading, error, refresh }`
- [X] T015 [US2] Rewrite `apps/mobile/app/(app)/reminders.tsx` as "Today's Pills" screen with dark StyleSheet theme, SectionList grouped by time, pill icons, dimmed past entries
- [X] T016 [US2] Update `apps/mobile/app/(app)/_layout.tsx` tab bar: rename "Reminders" to "Today" with clock icon

**Checkpoint**: `GET /schedules/today` returns correctly grouped daily entries. Mobile "Today" tab shows time-grouped medication rows with pill icons and dosages. Past entries are visually dimmed.

---

## Phase 5: User Story 3 — Medication Detail Shows Per-Schedule Dosage (Priority: P3)

**Goal**: The medication detail screen displays each schedule's time slots with their individual dosages rather than just the pattern description.

**Independent Test**: After saving a schedule with `{time: "08:00", dosage: 1}` and `{time: "20:00", dosage: 0.5}`, open the medication detail screen and confirm the schedule row shows "08:00 — 1 pill | 20:00 — 0.5 pill".

### Implementation for User Story 3

- [X] T017 [US3] Update `apps/backend/src/modules/medications/medications.service.ts` `findOne()` to pass `timeSlots` and `intervalDosage` to `humanReadableSchedule`
- [X] T018 [US3] Update `apps/mobile/app/(app)/medications/[id]/index.tsx`: add `formatSlotDetail()` helper that renders per-slot dosage text; show it as secondary text under each schedule's `humanReadable` line

**Checkpoint**: Medication detail screen shows per-slot dosage for each schedule alongside the human-readable summary.

---

## Phase 6: Polish & Cross-Cutting Concerns

- [X] T019 [P] Updated `apps/mobile/app/(app)/medications/[id]/schedules/[sid]/edit.tsx` to pass `timeSlots` and `intervalDosage` in `initial` prop
- [X] T020 [P] Built shared package and backend (`pnpm build`) — no TypeScript errors; mobile `tsc --noEmit` clean
- [ ] T021 Run the full local dev stack and execute the quickstart.md scenarios manually: apply migration → create schedule with different morning/evening dosages → verify in detail screen → verify in Today tab
- [ ] T022 [P] Commit all changes with message "feat: per-schedule dosage and pills-by-time daily view"

---

## Dependencies & Execution Order

### Phase Dependencies

- **Foundational (Phase 2)**: No dependencies — start immediately
- **US1 (Phase 3)**: Depends on Phase 2 fully complete (types + migration + schema)
- **US2 (Phase 4)**: Depends on Phase 2 complete; can start in parallel with US1 after T006 (migration applied)
- **US3 (Phase 5)**: Depends on Phase 2 complete and US1 T007 complete (backend returns timeSlots)
- **Polish (Phase 6)**: Depends on US1 + US2 + US3 complete

---

## Notes

- T006 (apply migration) must be run manually: `pnpm --filter backend db:migrate`
- T021 requires a running PostgreSQL instance and both servers started
