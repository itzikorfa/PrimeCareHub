# Data Model: Per-Schedule Dosage and Pills-by-Time View

## Changed Entities

### `schedules` table (modified)

Remove the `timesOfDay: jsonb` column (`string[]`). Replace with:

| Column | Type | Nullable | Description |
|--------|------|----------|-------------|
| `time_slots` | `jsonb` | yes | `{time: string, dosage: number}[]` — for `specific_times` and `days_of_week` patterns |
| `interval_dosage` | `real` | yes | Dosage per occurrence for `interval` pattern |

The `days_of_week` column is unchanged (`number[]`).

**Full modified `schedules` schema:**

| Column | Type | Notes |
|--------|------|-------|
| `id` | uuid PK | unchanged |
| `medication_id` | uuid FK → medications | unchanged |
| `user_id` | uuid FK → users | unchanged |
| `pattern_type` | enum | `specific_times` \| `interval` \| `days_of_week` — unchanged |
| `time_slots` | jsonb | **NEW** — replaces `times_of_day`. Array of `{time: "HH:MM", dosage: number}` |
| `interval_hours` | smallint | unchanged |
| `interval_dosage` | real | **NEW** — dosage per occurrence for interval pattern |
| `days_of_week` | jsonb | unchanged — `number[]` 0-6 |
| `timezone` | varchar(64) | unchanged |
| `is_active` | boolean | unchanged |
| `created_at` | timestamptz | unchanged |
| `updated_at` | timestamptz | unchanged |

**Validation rules:**
- `time_slots` entries: `time` must match `/^([01]\d|2[0-3]):[0-5]\d$/`; `dosage` must be a positive finite number > 0
- For `specific_times` and `days_of_week`: `time_slots` must have at least 1 entry
- For `interval`: `interval_dosage` must be > 0; `time_slots` is null
- `unitsPerDose` on `medications` remains as a visual default — it is no longer used for reminder dosage text

---

## New View Model (not stored, computed)

### `DailyDoseEntry`

Returned by `GET /schedules/today`. Computed from active schedules for the requesting user.

| Field | Type | Description |
|-------|------|-------------|
| `scheduledTime` | string | "HH:MM" in the user's local timezone |
| `medicationId` | string | UUID |
| `medicationName` | string | |
| `iconSpec` | IconSpec | For rendering the pill visual |
| `dosage` | number | Units to take at this time |
| `isPast` | boolean | True if `scheduledTime` < current local time |

Entries are sorted by `scheduledTime` ascending. Multiple medications at the same time are grouped under that time (client groups by `scheduledTime`).

---

## Migration Plan

**Migration**: `0003_schedule_time_slots.sql` (Drizzle migration)

Steps (in order, single transaction):

1. Add `time_slots jsonb` column to `schedules` (nullable)
2. Add `interval_dosage real` column to `schedules` (nullable)
3. For each schedule row where `pattern_type IN ('specific_times', 'days_of_week')`:
   - Join to `medications` to get `units_per_dose`
   - Set `time_slots = JSON array of {time: t, dosage: units_per_dose} for each t in times_of_day`
4. For each schedule row where `pattern_type = 'interval'`:
   - Join to `medications` to get `units_per_dose`
   - Set `interval_dosage = units_per_dose`
5. Drop `times_of_day` column

**Rollback**: Not supported after drop. A backup snapshot before migration is recommended.

---

## Updated Shared Types

### `TimeSlot` (new)

```ts
export interface TimeSlot {
  time: string;    // "HH:MM"
  dosage: number;  // positive, supports decimals
}
```

### `Schedule` (updated)

```ts
export interface Schedule {
  id: string;
  medicationId: string;
  userId: string;
  patternType: SchedulePatternType;
  timeSlots: TimeSlot[] | null;   // replaces timesOfDay
  intervalHours: number | null;
  intervalDosage: number | null;  // new
  daysOfWeek: number[] | null;
  timezone: string;
  isActive: boolean;
  humanReadable?: string;
  createdAt: string;
  updatedAt: string;
}
```

### `DailyDoseEntry` (new)

```ts
export interface DailyDoseEntry {
  scheduledTime: string;   // "HH:MM"
  medicationId: string;
  medicationName: string;
  iconSpec: IconSpec;
  dosage: number;
  isPast: boolean;
}
```

### `CreateScheduleDto` Zod schema (updated)

```ts
const TimeSlotSchema = z.object({
  time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  dosage: z.number().positive().finite(),
});

// specific_times: timeSlots array
// interval: intervalHours + intervalDosage
// days_of_week: timeSlots array + daysOfWeek
```
