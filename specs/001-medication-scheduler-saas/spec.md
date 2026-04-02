# Feature Specification: PrimeCareHub — Cross-Platform Medication Scheduler SaaS

**Feature Branch**: `001-medication-scheduler-saas`
**Created**: 2026-03-28
**Status**: Draft
**Input**: Full-stack SaaS medication scheduler with pill visuals, cross-platform (web + mobile), monorepo architecture.

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Account Creation & Login (Priority: P1)

A new user discovers PrimeCareHub, creates an account with their email and password, sets their timezone and language preferences, and successfully logs in. On subsequent visits, they log in and are taken directly to their medication list.

**Why this priority**: Without authentication, no other feature is accessible. This is the gateway to the entire product and must work flawlessly before anything else.

**Independent Test**: Create a new account via the sign-up screen, confirm login works with the same credentials, and verify the user lands on the medication list screen. Delivers value as a standalone user registration system.

**Acceptance Scenarios**:

1. **Given** a visitor on the public landing page, **When** they click "Sign Up" and provide a valid email, password, timezone, and language, **Then** an account is created and they are redirected to the (empty) medication list.
2. **Given** a registered user on the login screen, **When** they enter correct credentials, **Then** they are authenticated and see their medication list.
3. **Given** a registered user on the login screen, **When** they enter an incorrect password, **Then** a clear error message is shown and no access is granted.
4. **Given** a logged-in user, **When** they choose "Forgot Password" and provide their email, **Then** they receive a password reset link and can set a new password.
5. **Given** a logged-in user, **When** they log out, **Then** their session is invalidated and they are returned to the public landing page.

---

### User Story 2 - Medication Catalog Management (Priority: P2)

A user adds their medications to their personal catalog. For each medication they specify the name, type (pill, injection, liquid), physical appearance (shape, color, size), dosage units, constraints (with food, before sleep, etc.), and optional notes. They can view, edit, and delete entries. As they fill in the form, a live visual preview of the pill or injection renders on screen. By default each medication is private to the user.

**Why this priority**: The medication catalog is the core data foundation. Without it, scheduling and reminders have nothing to act on.

**Independent Test**: Add a new medication with all fields, confirm it appears in the list with a small icon preview, edit it, then delete it. Delivers a standalone medication management experience.

**Acceptance Scenarios**:

1. **Given** a logged-in user on the medication list, **When** they tap "Add Medication" and fill in all required fields, **Then** the medication is saved as private and appears in the list with a small visual icon.
2. **Given** a user filling in the medication form, **When** they select shape "round", color "white", and size "0.5 cm", **Then** a live pill drawing matching those properties is displayed in real time.
3. **Given** a user filling in the medication form, **When** they select type "injection", **Then** the live preview changes to show a syringe drawing.
4. **Given** a user viewing a medication's detail page, **When** they tap "Edit", change the color, and save, **Then** the medication list and detail page reflect the updated color and updated visual.
5. **Given** a user on a medication detail page, **When** they tap "Delete" and confirm, **Then** the medication and all its schedules are removed.

---

### User Story 2b - Submit Medication for Global Catalog (Priority: P2)

While creating or editing a private medication, a user can check a "Share with community" checkbox to nominate that medication for the global catalog. The medication enters a "pending approval" state and the user is informed that it is awaiting review. The medication remains fully usable as a private medication in the meantime. The user can see the pending status on the medication detail page and can withdraw the submission at any time before it is approved.

**Why this priority**: Tied to medication management — the global catalog grows only from user contributions. Discovering and using the global catalog (User Story 2c) depends on there being approved entries.

**Independent Test**: Create a medication, check "Share with community", save it, and verify the medication detail page shows a "Pending approval" badge. Confirm the medication still appears in the user's private list and is schedulable.

**Acceptance Scenarios**:

1. **Given** a user on the medication create/edit form, **When** they check "Share with community" and save, **Then** the medication is saved and its global-sharing status is set to "pending approval".
2. **Given** a medication with pending approval status, **When** the user views its detail page, **Then** a clear "Pending approval" indicator is shown.
3. **Given** a medication with pending approval status, **When** the user unchecks "Share with community" and saves, **Then** the submission is withdrawn and the status returns to private.
4. **Given** a medication with pending approval status, **When** the user edits its core fields (name, shape, color, etc.) and saves, **Then** the edited version becomes the submission under review.
5. **Given** a medication with pending approval status, **When** the user deletes the medication, **Then** the pending submission is also cancelled and removed from the admin review queue.

---

### User Story 2c - Discover & Use Global Catalog Medications (Priority: P3)

A user opening the "Add Medication" flow can optionally search the approved global catalog before entering everything manually. When they find a matching medication, they can import it into their private catalog with a single tap. The imported entry is pre-filled with the global medication's name, type, appearance, icon spec, and default constraints, which the user can then adjust to their own needs. Changes the user makes after import do not affect the global catalog entry.

**Why this priority**: Reduces friction for new users and improves data quality by reusing verified medication definitions, but the product is still usable without it.

**Independent Test**: With at least one approved global medication in the catalog, open "Add Medication", search the global catalog, select a result, and confirm the form is pre-filled. Save it and verify it appears as a private medication in the user's list.

**Acceptance Scenarios**:

1. **Given** a user on the "Add Medication" screen, **When** they tap "Search global catalog" and type a medication name, **Then** matching approved global medications are shown with their name, type, and pill visual.
2. **Given** a user viewing a global catalog result, **When** they tap "Use this medication", **Then** a new private medication is created in their catalog pre-filled with the global entry's data.
3. **Given** a user who imported a medication from the global catalog, **When** they edit any field of their copy, **Then** the global catalog entry is unchanged.
4. **Given** a global catalog search with no matching results, **When** the user searches, **Then** an appropriate "no results" message is shown and the user can proceed to fill in the form manually.
5. **Given** a global medication that was later un-approved or removed by an admin, **When** an existing user has already imported it, **Then** their private copy is unaffected.

---

### User Story 2d - Admin Approval of Global Submissions (Priority: P4)

An administrator opens a dedicated admin panel listing all medications submitted for global catalog approval. For each submission the admin can see the full medication details and pill visual. The admin can approve the submission (making it visible to all users in global catalog searches), reject it with an optional reason, or request more information. The submitting user is notified by email of the outcome.

**Why this priority**: Required to maintain quality in the global catalog. Without it the system cannot safely expose community-submitted data to all users.

**Independent Test**: Submit a medication for global approval as a regular user, log in as an admin, find the pending submission, approve it, and verify it now appears in global catalog search results for other users.

**Acceptance Scenarios**:

1. **Given** an admin on the admin panel, **When** they view the pending submissions list, **Then** each entry shows the medication name, submitter (anonymized or by email), submission date, and pill visual preview.
2. **Given** an admin reviewing a submission, **When** they click "Approve", **Then** the medication is added to the global catalog and becomes searchable by all users immediately.
3. **Given** an admin reviewing a submission, **When** they click "Reject" and optionally provide a reason, **Then** the submission is declined, the medication remains private to the submitter, and the submitter receives an email notification with the reason.
4. **Given** an approved global medication, **When** the admin later removes it from the global catalog, **Then** it no longer appears in global catalog searches, but any private copies already imported by users remain intact.
5. **Given** a newly approved medication, **When** the submitting user views their medication detail page, **Then** the status changes from "Pending approval" to "Approved — visible in global catalog".

---

### User Story 3 - Schedule Definition for Medications (Priority: P5)

A user selects a medication and defines one or more schedules for taking it: specific times of day, an every-X-hours interval, or specific days of the week. The form shows a human-readable summary of the schedule (e.g., "Every day at 08:00 and 20:00") and a visual preview of what will be taken (e.g., "3 white round pills"). Multiple schedules can be defined per medication.

**Why this priority**: Scheduling is the feature that transforms a catalog into an active health management tool. It directly enables reminders.

**Independent Test**: Select a medication, create a schedule for "08:00 and 20:00 daily", confirm the human-readable summary appears and that the schedule is listed on the medication detail page.

**Acceptance Scenarios**:

1. **Given** a user on the schedule creation screen for a medication, **When** they select "specific times" and choose 08:00 and 20:00, **Then** the summary reads "Every day at 08:00 and 20:00".
2. **Given** a user on the schedule creation screen, **When** they select "every X hours" and enter 6, **Then** the summary reads "Every 6 hours".
3. **Given** a user on the schedule creation screen, **When** they select specific days of the week (Mon, Wed, Fri) and a time, **Then** the summary reads "Monday, Wednesday, Friday at [time]".
4. **Given** a saved schedule, **When** the user views the medication detail page, **Then** all schedules for that medication are listed with their human-readable descriptions.
5. **Given** a saved schedule, **When** the user edits or deletes it, **Then** the change is reflected immediately on the medication detail page.

---

### User Story 4 - Upcoming Reminders View (Priority: P6)

A user opens the "Upcoming Reminders" screen and sees a chronologically sorted list of their upcoming medication events for the next 24–48 hours. Each reminder shows the medication name, dosage, constraints (e.g., "take with food"), and a visual pill/injection icon. This gives users a quick at-a-glance overview of what they need to take and when.

**Why this priority**: The reminders view is the primary daily-use screen. It aggregates all schedules into an actionable, visual list.

**Independent Test**: With at least one medication and one schedule configured, open the reminders screen and verify upcoming events appear sorted by time with the correct pill visuals.

**Acceptance Scenarios**:

1. **Given** a user with one medication scheduled daily at 08:00, **When** they open the Reminders screen at 07:00, **Then** they see that medication listed at 08:00 with its pill visual and constraints.
2. **Given** a user with multiple medications at overlapping times, **When** they view the Reminders screen, **Then** all events are sorted chronologically and each shows the correct icon.
3. **Given** a user whose next reminder is more than 24 hours away, **When** they view the Reminders screen, **Then** they see an appropriate "no upcoming reminders" message or the next upcoming event is shown with its time.
4. **Given** a user in timezone UTC+3, **When** a schedule is set for 08:00 local time, **Then** the reminder appears at 08:00 in the user's local timezone, not UTC.

---

### User Story 5 - Email Notifications (Priority: P7)

The system automatically sends an email to the user in advance of a scheduled medication event. The email contains the medication name, dosage, constraint instructions, and a description of the pill visual.

**Why this priority**: In-app reminders require users to actively open the app. Email notifications provide a push-based reminder channel that works even when the app is not open.

**Independent Test**: With a schedule configured for a time 5–10 minutes in the future, wait for the email to arrive and verify it contains the correct medication name, dosage, and constraint info.

**Acceptance Scenarios**:

1. **Given** a schedule at 08:00 and a background job running, **When** 08:00 arrives (or a configured lead-time before it), **Then** the user receives an email listing the medication name, dosage, and constraints.
2. **Given** a user who has disabled email notifications in their profile, **When** a scheduled time arrives, **Then** no email is sent.
3. **Given** a medication with the constraint "take with food", **When** the reminder email is sent, **Then** the constraint is clearly stated in the email body.

---

### User Story 6 - Public Landing Page (Priority: P8)

A visitor who has not yet created an account reaches the public landing page. They see a clear description of PrimeCareHub, highlights of key features (pill visual scheduler, multi-device, reminders), and prominent call-to-action buttons for signing up or logging in.

**Why this priority**: The landing page drives user acquisition but does not block any core functionality. It is last among MVP stories.

**Independent Test**: Visit the root URL without being logged in, confirm landing page content is visible and CTA buttons navigate correctly to sign-up and login screens.

**Acceptance Scenarios**:

1. **Given** an unauthenticated visitor at the root URL, **When** the page loads, **Then** they see the product name, a short description, feature highlights, and "Sign Up" / "Log In" buttons.
2. **Given** an unauthenticated visitor, **When** they click "Sign Up", **Then** they are taken to the sign-up screen.
3. **Given** an authenticated user who navigates to the root URL, **When** the page loads, **Then** they are redirected to their medication list.

---

### Edge Cases

- What happens when a user has no medications yet? The medication list shows an empty-state message with a prompt to add the first medication.
- What happens when a schedule is deleted — are pending reminders also removed? Yes, any not-yet-delivered reminders tied to that schedule are cancelled.
- What happens when a user changes their timezone in their profile? All future reminder times are recalculated based on the new timezone; past reminders are unaffected.
- What happens when two schedules produce reminders at the exact same time? Both appear as separate entries in the reminders list.
- What happens if the background job is delayed or skipped? Reminders are generated on a best-effort basis; missed reminder events are not re-sent retroactively (they are simply skipped).
- What happens when a user enters an invalid email during sign-up? A clear validation error is shown before the form can be submitted.
- What happens when a medication is deleted but its scheduled reminders are already queued? Queued reminders for the deleted medication are cancelled and not delivered.
- What happens on a device with no internet connection? The app shows cached data where available and a clear offline indicator; actions that require a server are disabled.
- What happens if a user submits the same medication name for global approval more than once? The system should prevent duplicate submissions from the same user for an identical medication name; the user is informed a pending or approved entry already exists.
- What happens when a global medication is edited after approval? Changes to a globally approved entry do not automatically update private copies already imported by other users. If an admin needs to correct a global entry, they update it in the global catalog only.
- What happens if an admin account does not exist yet? The system requires at least one admin account to be seeded at setup; this is a deployment concern, not a user-facing flow.
- What happens when a user imports a global medication that has the same name as an existing private medication? The system allows the import and creates a second private entry — the user is responsible for managing duplicates in their catalog.
- What happens to a pending submission when its approval is taking a long time? The submission stays in "Pending" state indefinitely until acted on by an admin. No automatic timeout or expiry applies in MVP.

---

## Requirements *(mandatory)*

### Functional Requirements

**Authentication & Accounts**

- **FR-001**: System MUST allow users to register with email and password.
- **FR-002**: System MUST validate email format and enforce a minimum password strength (at least 8 characters) during registration.
- **FR-003**: System MUST allow registered users to log in with email and password and receive a secure session token.
- **FR-004**: System MUST allow users to log out, invalidating their session immediately.
- **FR-005**: System MUST allow users to request a password reset via email and complete the reset through a time-limited link.
- **FR-006**: System MUST allow users to set and update their timezone, preferred language, and email notification preference.
- **FR-007**: System MUST protect all non-public endpoints so that unauthenticated requests are rejected.

**Medication Catalog**

- **FR-008**: System MUST allow a logged-in user to create a medication entry with: name, type (pill / injection / liquid / other), shape (round / oval / capsule / tablet / other), color (free text or palette), approximate size, units per dose, constraints (with food / after food / empty stomach / before sleep / do-not-eat-for-X-hours / none), and optional free-text notes.
- **FR-009**: System MUST derive and store an "icon spec" record for each medication, capturing shape, color, size, units, whether it is an injection, and any other fields needed to render the visual.
- **FR-010**: System MUST display a live visual preview of the pill or injection while the user is filling in or editing the medication form.
- **FR-011**: System MUST allow a logged-in user to view their full medication list with name, type, and a small icon preview per entry.
- **FR-012**: System MUST allow a user to view all details of a single medication including its icon spec and all associated schedules.
- **FR-013**: System MUST allow a user to edit any field of an existing medication and save the changes.
- **FR-014**: System MUST allow a user to delete a medication, which also removes all associated schedules and cancels pending reminders.
- **FR-015**: System MUST ensure a user can only access, modify, or delete their own medications.

**Global Medication Catalog**

- **FR-016**: Every medication MUST be private to its owner by default and not visible to any other user.
- **FR-017**: System MUST allow a user to nominate any of their private medications for the global catalog by enabling a "Share with community" option on the medication create/edit form.
- **FR-018**: Upon submission, the medication's global-sharing status MUST be set to "pending approval" and the medication MUST remain fully functional as a private medication in the meantime.
- **FR-019**: System MUST display a clear "Pending approval" status indicator on the medication detail page for submissions awaiting review.
- **FR-020**: System MUST allow a user to withdraw their pending submission at any time before it is approved, reverting the medication's status to private.
- **FR-021**: System MUST prevent a user from submitting the same medication name for global approval more than once simultaneously (duplicate pending submissions from the same user for the same name are blocked).
- **FR-022**: System MUST provide a dedicated admin-only panel listing all medications pending global approval, showing the full medication details and pill visual for each.
- **FR-023**: An admin MUST be able to approve a pending submission, immediately making that medication discoverable in the global catalog by all users.
- **FR-024**: An admin MUST be able to reject a pending submission with an optional written reason, keeping the medication private and notifying the submitting user by email.
- **FR-025**: An admin MUST be able to remove a previously approved medication from the global catalog at any time; existing private copies imported by users are unaffected.
- **FR-026**: System MUST notify the submitting user by email when their submission is approved or rejected, including the admin's rejection reason where provided.
- **FR-027**: System MUST allow any logged-in user to search the global catalog of approved medications by name.
- **FR-028**: Global catalog search results MUST display the medication name, type, and pill visual for each approved entry.
- **FR-029**: System MUST allow a user to import any approved global medication into their private catalog with a single action, pre-filling all fields from the global entry.
- **FR-030**: After import, changes the user makes to their private copy MUST NOT affect the original global catalog entry.
- **FR-031**: System MUST update the submitting user's medication detail view to show "Approved — visible in global catalog" after their submission is approved.

**Scheduling**

- **FR-032**: System MUST allow a user to create a schedule for a medication with at least one of: specific times of day, an every-X-hours interval, or specific days of the week (combined with a time).
- **FR-033**: System MUST store all schedule times in a timezone-aware format, using the user's configured timezone for interpretation.
- **FR-034**: System MUST display a human-readable plain-language description of each schedule (e.g., "Every day at 08:00 and 20:00", "Every 6 hours", "Monday, Wednesday, Friday at 09:00").
- **FR-035**: System MUST display a visual preview on the schedule form showing the pill/injection icon for the associated medication.
- **FR-036**: System MUST allow a user to edit or delete any of their medication schedules.
- **FR-037**: System MUST allow multiple schedules per medication.

**Reminders & Notifications**

- **FR-038**: System MUST run a background worker that generates upcoming reminder events by scanning active schedules within a configurable time horizon (default: next 24 hours).
- **FR-039**: System MUST expose an in-app "Upcoming Reminders" view showing all upcoming reminder events in chronological order.
- **FR-040**: Each reminder entry MUST include: medication name, dosage (units per dose), constraints, scheduled time, and icon spec for rendering the visual.
- **FR-041**: System MUST send reminder notification emails to users whose email notification preference is enabled, at or before the scheduled medication time.
- **FR-042**: System MUST NOT send email reminders to users who have disabled email notifications.
- **FR-043**: System MUST cancel pending reminders when the associated medication or schedule is deleted.

**Cross-Platform & Navigation**

- **FR-044**: The application MUST function as a native mobile app (iOS and Android) and as a web application from a single shared codebase.
- **FR-045**: The application MUST support file-based routing with the following routes: `/` (landing), `/login`, `/signup`, `/reset-password`, `/medications`, `/medications/[id]`, `/medications/new`, `/medications/[id]/edit`, `/medications/[id]/schedules/new`, `/medications/[id]/schedules/[sid]/edit`, `/reminders`, `/admin/approvals`.
- **FR-046**: Unauthenticated users MUST be redirected to the landing page or login screen when attempting to access protected routes.
- **FR-047**: The admin approval panel MUST only be accessible to users with the admin role; regular users attempting to access it MUST be denied.

**Internationalization**

- **FR-048**: All user-facing text MUST be served through an internationalization layer with English as the initial locale and the structure in place to add Hebrew (and other languages) without code changes.

### Key Entities

- **User**: An individual account holder. Has email, hashed password, role (regular / admin), timezone, language preference, email-notification flag, and multi-tenant affiliation (reserved for future use).
- **Medication**: A single drug/supplement in a user's private catalog. Belongs to one user. Has name, type, shape, color, size, units per dose, constraints, notes, an embedded icon spec, and a global-sharing status (private / pending / approved). Approved entries are linked to a corresponding GlobalMedication record.
- **IconSpec**: A structured description derived from a medication's visual attributes. Contains shape, color, size label, number of units, and whether it is an injection. Used by the client to render visuals without additional server calls. Stored on both private Medication records and GlobalMedication records.
- **GlobalMedication**: An approved, community-visible medication entry in the global catalog. Created when an admin approves a submission. Has the same visual and descriptive fields as Medication, plus the original submitter reference and approval date. Read-only to regular users; manageable by admins.
- **GlobalSubmission**: A record tracking the lifecycle of a user's request to make their medication global. References the source Medication, the submitting user, submission date, status (pending / approved / rejected / withdrawn), and optional admin rejection reason.
- **Schedule**: Defines when a medication should be taken. Belongs to one medication. Stores the pattern type (specific times / interval / days-of-week), the relevant time values, and the user's timezone at time of creation.
- **Reminder**: A concrete upcoming event derived from a schedule. Stores the medication reference, scheduled UTC datetime, icon spec snapshot, dosage, and delivery status (pending / sent / cancelled).

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can complete account registration in under 2 minutes from the landing page.
- **SC-002**: Users can add a new medication with all fields and a visual preview in under 3 minutes.
- **SC-003**: Users can create a schedule for a medication in under 90 seconds.
- **SC-004**: The upcoming reminders screen loads and displays all upcoming events within 2 seconds on a standard mobile connection.
- **SC-005**: Reminder emails are delivered within 5 minutes of the scheduled medication time.
- **SC-006**: 95% of users with at least one medication and schedule can view correct upcoming reminders without contacting support.
- **SC-007**: The same codebase runs without functional differences on iOS, Android, and web browsers — all critical user flows work across all three platforms.
- **SC-008**: All private medication and schedule data is correctly scoped per user — no user can read, modify, or delete another user's private data.
- **SC-009**: The system correctly adjusts reminder times when a user changes their timezone, with no reminders delivered at the wrong local time.
- **SC-010**: The application text is fully translatable — adding a new locale requires only adding a translation file, with no code changes to UI components.
- **SC-011**: Users can submit a medication for global catalog consideration in under 30 seconds (one checkbox on an existing medication form).
- **SC-012**: Admins can review, approve, or reject a pending submission in under 60 seconds from the admin panel.
- **SC-013**: Submitting users receive an email notification of approval or rejection within 5 minutes of the admin's action.
- **SC-014**: Approved global medications appear in search results for all users within 60 seconds of admin approval.
- **SC-015**: A user can find and import a global medication into their private catalog in under 60 seconds from the "Add Medication" screen.

---

## Assumptions

- Users have a valid email address they can receive messages at — email is used as the primary identifier and for password reset.
- Password reset is handled via a time-limited email link (expires in 24 hours); no SMS-based reset is needed for MVP.
- Multi-tenant features (families, organizations) are deferred — the data model will be designed to accommodate them in the future, but no multi-user sharing UI is built for MVP.
- Push notifications to mobile devices are deferred to a post-MVP phase; MVP covers in-app reminders list and email only.
- The background reminder worker runs at a minimum frequency of every 15 minutes to ensure timely reminder generation.
- Email delivery relies on a standard transactional email service; the spec does not prescribe which provider.
- The visual pill/injection drawing is rendered as a vector graphic using information already available in the icon spec — no server-side image generation is required.
- "Approximate size" is stored as a categorical label (e.g., small / medium / large) or a numeric value in centimeters — either is acceptable; the exact format will be decided during implementation.
- The app starts with English only; all UI strings are wrapped in the i18n layer from day one to avoid retrofit work when Hebrew is added.
- Users are assumed to use the app in environments with intermittent connectivity; the app should gracefully degrade when offline.
- Data retention follows standard healthcare app best practices; user data is retained for the lifetime of the account and deleted upon account deletion.
- All medications are private by default; the global-sharing opt-in is an explicit user action, never automatic.
- Admin accounts are seeded at deployment; there is no self-service admin registration flow.
- The global catalog stores a snapshot of the medication data at the time of approval; changes an admin makes to a global entry after approval are independent of the submitter's private copy.
- Imported global medications are independent copies; they are not linked to the global entry after import, so the user owns and controls their copy entirely.
- The admin panel is web-accessible; admin workflows are not required to work on mobile native in MVP.
