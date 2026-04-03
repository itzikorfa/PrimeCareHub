# Research: Per-Schedule Dosage and Pills-by-Time View

## Decision 1: Schema change strategy for per-time dosage

**Decision**: Replace `timesOfDay: string[]` JSONB with `timeSlots: {time: string, dosage: number}[]` JSONB on the `schedules` table. Add a separate `intervalDosage` numeric column for interval-based schedules.

**Rationale**: The existing `timesOfDay` is a simple string array. Replacing it with an object array (`{time, dosage}`) is the most compact change — one column holds both the time and the dosage together, which is how the app already reads and writes time lists (as an atomic unit). A separate column (`dosages`) would require keeping two arrays in sync. Switching to a separate join table would be over-engineered for this use case.

**Alternatives considered**:
- Separate `dosages: jsonb` column (parallel array to `timesOfDay`) — rejected because parallel arrays are error-prone and harder to extend.
- Separate `schedule_time_slots` join table — rejected as premature normalization; JSONB is already used for other arrays in the schema (`constraints`, `daysOfWeek`) and is consistent with the project's patterns.
- Keeping `timesOfDay` and adding `timeSlots` — rejected as it creates ambiguity about which is canonical.

---

## Decision 2: Backward compatibility migration

**Decision**: Write a Drizzle migration that converts existing `timesOfDay: string[]` rows to `timeSlots: {time, dosage}[]` using the parent medication's `unitsPerDose` as the default dosage. Rows with `patternType = 'interval'` get `intervalDosage` set to the medication's `unitsPerDose`. The `timesOfDay` column is dropped after migration.

**Rationale**: This is a one-time data migration. All existing users' schedules will continue working with dosage = their medication's `unitsPerDose` (the only dosage value that existed before). No user action required.

**Alternatives considered**:
- Keeping `timesOfDay` as a deprecated column and reading both — rejected as it creates dual-path logic indefinitely.
- Making `timeSlots` nullable and handling null at runtime — rejected because it pushes the migration burden into application code permanently.

---

## Decision 3: Pills-by-time API approach

**Decision**: Add a new endpoint `GET /schedules/today` that computes today's dose entries on the fly from active schedules. Returns a list of time-grouped entries: `{time, medicationId, medicationName, iconSpec, dosage}` sorted chronologically. Does NOT depend on the reminders table (which is for background job tracking, not real-time display).

**Rationale**: The reminders table is populated by a background worker 30 minutes ahead. Using it for "today's view" would mean the first time of day might be missing until the worker runs. Computing from schedules directly is always accurate and works even if the worker hasn't run.

**Alternatives considered**:
- Querying the reminders table for today — rejected because it has a 30-min lookahead window, not a full-day view, and may be stale.
- Client-side computation from schedules — rejected because it requires the client to replicate timezone-aware occurrence logic, which already lives in the backend's `schedule.utils.ts`.

---

## Decision 4: Dosage numeric type

**Decision**: Store dosage as PostgreSQL `real` (float4) in the DB. Represent as `number` in TypeScript. Validate as a positive finite number (> 0) in Zod.

**Rationale**: `real` supports decimal values like 0.5, 0.25, 1.5 which are common for half-pills. Using `numeric` (arbitrary precision decimal) is overkill for medication dosages. `integer`/`smallint` cannot represent fractional doses.

**Alternatives considered**:
- `numeric(5,2)` — more precise but unnecessary; dosages are never more than 2 decimal places in practice, and `real` handles this fine for display purposes.
- Integer (multiply by 4 to store quarters) — rejected as too obscure.

---

## Decision 5: Pills-by-time view location in mobile app

**Decision**: Replace the existing "Upcoming Reminders" tab screen (`reminders.tsx`) with the new "Today's Pills" view. The new view shows today's doses grouped by time of day. The existing reminders list (48-hour lookahead) is demoted to a secondary section within the same screen (or removed from MVP scope).

**Rationale**: The tab bar has limited space and "Today" is more immediately useful than "Upcoming 48h". The existing reminders screen uses NativeWind className which is also due for a StyleSheet migration.

**Alternatives considered**:
- Keeping reminders screen and adding a new separate tab — rejected to avoid cluttering the tab bar.
- Making it a sub-section of the medications list — rejected because it deserves its own tab for discoverability.
