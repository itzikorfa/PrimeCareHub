# API Contracts: Per-Schedule Dosage and Pills-by-Time View

Base URL: `/api/v1`
Auth: All endpoints require `Authorization: Bearer <token>`

---

## Modified Endpoints

### `POST /medications/:id/schedules`

Create a new schedule with per-slot dosage.

**Request body** — `specific_times`:
```json
{
  "patternType": "specific_times",
  "timeSlots": [
    { "time": "08:00", "dosage": 1 },
    { "time": "20:00", "dosage": 0.5 }
  ],
  "timezone": "America/New_York"
}
```

**Request body** — `interval`:
```json
{
  "patternType": "interval",
  "intervalHours": 8,
  "intervalDosage": 2,
  "timezone": "UTC"
}
```

**Request body** — `days_of_week`:
```json
{
  "patternType": "days_of_week",
  "daysOfWeek": [1, 2, 3, 4, 5],
  "timeSlots": [
    { "time": "08:00", "dosage": 1 },
    { "time": "22:00", "dosage": 0.5 }
  ],
  "timezone": "UTC"
}
```

**Response `201`**:
```json
{
  "id": "uuid",
  "medicationId": "uuid",
  "patternType": "specific_times",
  "timeSlots": [
    { "time": "08:00", "dosage": 1 },
    { "time": "20:00", "dosage": 0.5 }
  ],
  "intervalHours": null,
  "intervalDosage": null,
  "daysOfWeek": null,
  "timezone": "America/New_York",
  "isActive": true,
  "humanReadable": "Daily at 8:00 AM and 8:00 PM",
  "createdAt": "2026-04-03T10:00:00Z",
  "updatedAt": "2026-04-03T10:00:00Z"
}
```

**Validation errors `400`**:
- `timeSlots` missing or empty for `specific_times` / `days_of_week`
- Any `dosage` ≤ 0 or non-finite
- `intervalDosage` missing or ≤ 0 for `interval` pattern
- Invalid time format (not HH:MM)

---

### `PATCH /medications/:id/schedules/:sid`

Update an existing schedule. Same body shape as POST.

**Response `200`**: Same shape as POST 201 response.

---

### `GET /medications/:id/schedules`

Returns list of schedules. Each schedule now includes `timeSlots` and `intervalDosage` instead of `timesOfDay`.

**Response `200`**:
```json
[
  {
    "id": "uuid",
    "patternType": "specific_times",
    "timeSlots": [
      { "time": "08:00", "dosage": 1 },
      { "time": "20:00", "dosage": 0.5 }
    ],
    "intervalHours": null,
    "intervalDosage": null,
    "daysOfWeek": null,
    "timezone": "UTC",
    "isActive": true,
    "humanReadable": "Daily at 8:00 AM and 8:00 PM"
  }
]
```

---

## New Endpoints

### `GET /schedules/today`

Returns all of the authenticated user's dose entries for today, computed from active schedules.

**Query params**: none (uses user's stored timezone)

**Response `200`**:
```json
[
  {
    "scheduledTime": "08:00",
    "medicationId": "uuid",
    "medicationName": "Aspirin",
    "iconSpec": { "shape": "round", "color": "#ffffff", "sizeLabel": "small", "unitsPerDose": 1, "isInjection": false },
    "dosage": 1,
    "isPast": false
  },
  {
    "scheduledTime": "08:00",
    "medicationId": "uuid-2",
    "medicationName": "Vitamin D",
    "iconSpec": { ... },
    "dosage": 2,
    "isPast": false
  },
  {
    "scheduledTime": "20:00",
    "medicationId": "uuid",
    "medicationName": "Aspirin",
    "iconSpec": { ... },
    "dosage": 0.5,
    "isPast": true
  }
]
```

Sorted by `scheduledTime` ascending. `isPast` is computed relative to the current UTC time converted to the user's timezone.

**Response `200` (empty)**:
```json
[]
```

---

## Updated `humanReadableSchedule` util

The `humanReadableSchedule` function in `@primecarehuib/shared` needs to accept `timeSlots` (with dosage) instead of `timesOfDay`. The human-readable string for a `specific_times` schedule with dosage should render as:

- Input: `timeSlots: [{time: "08:00", dosage: 1}, {time: "20:00", dosage: 0.5}]`
- Output: `"Daily at 8:00 AM (1 pill) and 8:00 PM (0.5 pill)"`

For interval:
- Input: `intervalHours: 8, intervalDosage: 2`
- Output: `"Every 8 hours (2 pills)"`
