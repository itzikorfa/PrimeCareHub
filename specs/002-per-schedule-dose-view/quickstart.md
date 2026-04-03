# Quickstart / Integration Scenarios

## Scenario 1: Set different dosages for morning and evening

**Setup**: User has "Aspirin" medication already created.

1. Open Aspirin → Add Schedule
2. Select "Specific Times"
3. Enter time "08:00", dosage "1"
4. Tap "+ Add time", enter "20:00", dosage "0.5"
5. Tap "Add Schedule"

**Expected**: Schedule saved. Medication detail shows "08:00 — 1 pill | 20:00 — 0.5 pill". Tomorrow's pills-by-time view shows Aspirin under both 08:00 (1 pill) and 20:00 (0.5 pill) slots.

---

## Scenario 2: Edit existing schedule to change dosage

**Setup**: Aspirin has schedule "08:00 → 1 pill, 20:00 → 0.5 pill" (from Scenario 1).

1. On Aspirin detail, tap Edit on the schedule
2. Change 20:00 dosage from "0.5" to "1"
3. Tap "Save Changes"

**Expected**: Schedule updated. Pills-by-time view now shows 1 pill at 20:00 for Aspirin.

---

## Scenario 3: Interval schedule with dosage

1. Open any medication → Add Schedule
2. Select "Every X Hours", set interval to 6 hours, dosage to 2
3. Save

**Expected**: Today's view shows upcoming 6-hour interval times with "2 pills" each.

---

## Scenario 4: Pills-by-time view with multiple medications

**Setup**:
- Aspirin: 08:00 → 1 pill, 20:00 → 0.5 pill
- Vitamin D: 08:00 → 2 capsules

1. Open "Today" tab

**Expected**:
- Time group "08:00": Aspirin (1 pill), Vitamin D (2 capsules)
- Time group "20:00": Aspirin (0.5 pill)
- Time groups in the past (before current time) appear dimmed

---

## Scenario 5: Backward-compatible existing schedules

**Setup**: Existing schedule created before this feature, with `timesOfDay: ["08:00", "20:00"]` and medication `unitsPerDose: 1`.

**After migration**: Schedule is automatically shown as "08:00 → 1 pill, 20:00 → 1 pill". No user action needed.

---

## Scenario 6: Validation — zero dosage rejected

1. Open schedule form, enter time "08:00", dosage "0"
2. Tap Save

**Expected**: Error message "Dosage must be greater than 0". Save blocked.

---

## API Integration Tests

### Test: Create schedule with per-slot dosage
```
POST /api/v1/medications/{id}/schedules
Body: { patternType: "specific_times", timeSlots: [{time: "08:00", dosage: 1}, {time: "20:00", dosage: 0.5}] }
Expect: 201, response.timeSlots[0].dosage === 1, response.timeSlots[1].dosage === 0.5
```

### Test: Today's doses endpoint
```
GET /api/v1/schedules/today
Expect: 200, array of DailyDoseEntry, sorted by scheduledTime
Each entry has: scheduledTime (HH:MM), medicationName, dosage, isPast (boolean)
```

### Test: Validation rejects zero dosage
```
POST /api/v1/medications/{id}/schedules
Body: { patternType: "specific_times", timeSlots: [{time: "08:00", dosage: 0}] }
Expect: 400, validation error mentioning dosage
```
