# Feature Specification: Per-Schedule Dosage and Pills-by-Time View

**Feature Branch**: `002-per-schedule-dose-view`
**Created**: 2026-04-03
**Status**: Draft
**Input**: User description: "we need to change the way we set the amount, the amount of each medication should be set per schedule like I need to take aspirin 1 pill in the morning and 0.5 in evening, and create a view of pills by the times that we need to take them"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Set Dosage Per Schedule Time Slot (Priority: P1)

A user creates or edits a medication schedule and specifies how many units to take at each scheduled time. For example: Aspirin "1 pill at 08:00" and "0.5 pill at 20:00". The dosage is stored per time slot so the system knows exactly what to remind for each occurrence.

**Why this priority**: This is the foundational data change that all other stories depend on. Without per-time dosage the pills-by-time view cannot work, and reminders cannot carry accurate dose information.

**Independent Test**: A user can open the schedule form for any medication, assign a dosage to each time of day, save, and then retrieve the schedule to confirm each time slot has its own dosage stored correctly.

**Acceptance Scenarios**:

1. **Given** a user is creating a new "Specific Times" schedule, **When** they add "08:00" with dosage "1" and "20:00" with dosage "0.5", **Then** both time-dosage pairs are saved and displayed correctly on the schedule detail.

2. **Given** a user is editing an existing schedule, **When** they open the edit form, **Then** each time slot is pre-filled with its previously saved dosage, and the user can update each independently.

3. **Given** a "Every X Hours" schedule, **When** the user sets the interval dosage to "2", **Then** every reminder generated for that schedule carries dosage "2".

4. **Given** a "Days of Week" schedule with times "08:00" and "22:00", **When** the user sets dosage "1" for 08:00 and "0.5" for 22:00, **Then** each time slot on each selected day carries its respective dosage.

5. **Given** a user leaves a dosage field blank or enters "0", **Then** the system shows a validation error and prevents saving.

---

### User Story 2 - Pills-by-Time Daily View (Priority: P2)

A user opens a screen and sees all their medications for today grouped by the time of day they need to be taken — with a visual pill icon, medication name, and the exact dosage for that time slot. This gives a clear at-a-glance daily schedule.

**Why this priority**: This is the primary visible value of the feature. Once dosage-per-time is stored, this view makes it actionable by presenting a consolidated daily timeline.

**Independent Test**: A user with at least two medications each with different schedule times can open the pills-by-time view and see time slots ("08:00", "20:00") with correct medication names, pill icons, and dosages under each.

**Acceptance Scenarios**:

1. **Given** a user has Aspirin (08:00 → 1 pill, 20:00 → 0.5 pill) and Vitamin D (08:00 → 2 pills), **When** they open the pills-by-time view, **Then** they see two groups: "08:00" with Aspirin (1 pill) + Vitamin D (2 pills), and "20:00" with Aspirin (0.5 pill).

2. **Given** the pills-by-time view is open, **When** a time slot is in the past for today, **Then** those entries are visually distinguished (e.g., dimmed or labelled "taken") from upcoming ones.

3. **Given** a medication uses the "Every X Hours" pattern, **When** the user views the daily schedule, **Then** computed upcoming times for that day appear as individual entries with the correct dosage.

4. **Given** a user has no medications with schedules for today, **When** they open the view, **Then** a friendly empty-state message is shown.

5. **Given** the user taps a medication entry in the pills-by-time view, **Then** they are navigated to that medication's detail screen.

---

### User Story 3 - Medication Detail Shows Per-Schedule Dosage (Priority: P3)

On the medication detail screen, each listed schedule clearly shows its dosage per time slot (e.g., "08:00 — 1 pill | 20:00 — 0.5 pill") instead of a single global "units per dose" figure. Users can trust that what they read matches what reminders will tell them to take.

**Why this priority**: This is a display consistency improvement. It ensures the detail screen stays in sync with the new per-slot dosage model.

**Independent Test**: After saving a schedule with different dosages per time, the medication detail screen shows each schedule with per-time dosage values listed.

**Acceptance Scenarios**:

1. **Given** Aspirin has a schedule "08:00 → 1 pill, 20:00 → 0.5 pill", **When** the user views the Aspirin detail screen, **Then** the schedule row shows both time-dosage pairs clearly.

2. **Given** a schedule has a single time slot "12:00 → 1.5 pills", **When** displayed on the medication detail, **Then** it shows "12:00 — 1.5 pills".

---

### Edge Cases

- What happens with fractional dosages like 0.5 or 0.25 — the system must accept decimals, not just integers.
- What happens when a medication has no schedules — it must not appear in the pills-by-time view.
- How does the system handle "Every X Hours" schedules in the daily view — it must compute today's occurrence times from the interval and show them.
- If two medications are scheduled at the exact same time — both must appear in that time slot, not one replacing the other.
- Existing schedules created before this feature — they must migrate gracefully by inheriting the medication's `unitsPerDose` as the default dosage for each time slot, with no user action required.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The schedule form MUST allow the user to assign a dosage (positive number, decimals allowed) to each individual time slot.
- **FR-002**: For "Specific Times" and "Days of Week" patterns, dosage MUST be set per time-of-day entry (not as a single value for the whole schedule).
- **FR-003**: For "Every X Hours" patterns, a single dosage value MUST be set that applies to every generated occurrence.
- **FR-004**: Dosage values MUST accept positive decimal quantities (e.g., 0.5, 0.25, 1.5); zero and negative values MUST be rejected with a validation error.
- **FR-005**: The system MUST prevent saving a schedule if any time slot is missing a dosage.
- **FR-006**: The pills-by-time view MUST group all of a user's doses for the current day by clock time, in chronological order.
- **FR-007**: Each entry in the pills-by-time view MUST display the medication's pill icon, medication name, and the exact dosage for that time slot.
- **FR-008**: The pills-by-time view MUST visually distinguish past time slots from upcoming time slots within the current day.
- **FR-009**: The medication detail screen MUST display each schedule's time slots together with their individual dosage values.
- **FR-010**: Existing schedules without per-slot dosage data MUST default to the medication's `unitsPerDose` value for each time slot (backward-compatible).
- **FR-011**: Reminders generated by the system MUST include the specific dosage for each occurrence's time slot.

### Key Entities

- **ScheduleTimeSlot**: A single time-of-day entry within a schedule. Attributes: time (HH:MM string), dosage (positive decimal). Belongs to a Schedule.
- **Schedule** (updated): For "specific_times" and "days_of_week" patterns, time entries are replaced by ScheduleTimeSlot objects (time + dosage). For "interval" patterns, a new `intervalDosage` field is added.
- **DailyDoseEntry** (view model): A computed entry for the pills-by-time view. Contains: scheduled time, medication name, medication icon spec, dosage, isPast flag.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can assign different dosages to different times within a single schedule without leaving the schedule form — the whole setup takes under 2 minutes.
- **SC-002**: The pills-by-time view loads and displays all of a user's today's doses in under 2 seconds.
- **SC-003**: 100% of reminder events generated by the system carry the correct per-slot dosage (zero reminders with incorrect or missing dosage).
- **SC-004**: All existing schedules continue to generate reminders correctly after migration — zero user-reported dosage regressions.
- **SC-005**: Users can read what to take, when, and at what dose entirely from the pills-by-time view without tapping into any detail screen.

## Assumptions

- The "units per dose" field on the Medication entity remains as a visual hint for the pill icon preview and as a migration default, but per-schedule dosage takes over as the authoritative value for reminders.
- Fractional doses (e.g., 0.5) are input as a plain decimal number; a special "half-pill" graphical selector is not required.
- The pills-by-time view covers the current calendar day in the user's local timezone by default; browsing other days is out of scope for this feature.
- Interval-based schedules use one dosage per occurrence; varying dosage by time-of-day for interval schedules is out of scope.
- The feature applies to all platforms (mobile and web) using shared form and view components.
- Reminder notification content will be updated to include per-slot dosage; changes to push notification delivery infrastructure are out of scope.
