# Data Model: PrimeCareHub

**Phase**: 1 — Design
**Branch**: `001-medication-scheduler-saas`
**Date**: 2026-03-28

---

## Overview

Seven tables. Each table section includes: purpose, all columns with types and constraints, indexes, and validation rules from the spec.

---

## `users`

Stores individual account holders. The `role` column distinguishes regular users from admins (admin accounts are seeded at deployment; no self-service admin registration).

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| `id` | `uuid` | PK, default `gen_random_uuid()` | |
| `email` | `varchar(255)` | NOT NULL, UNIQUE | Lowercased at write time |
| `password_hash` | `text` | NOT NULL | bcrypt, min cost 12 |
| `role` | `enum('user','admin')` | NOT NULL, default `'user'` | |
| `timezone` | `varchar(64)` | NOT NULL, default `'UTC'` | IANA timezone string |
| `language` | `varchar(10)` | NOT NULL, default `'en'` | BCP-47 locale tag |
| `email_notifications` | `boolean` | NOT NULL, default `true` | |
| `refresh_token_hash` | `text` | NULLABLE | Hash of current valid refresh token; null after logout |
| `refresh_token_expires_at` | `timestamptz` | NULLABLE | |
| `created_at` | `timestamptz` | NOT NULL, default `now()` | |
| `updated_at` | `timestamptz` | NOT NULL, default `now()` | Updated by trigger or application |

**Indexes**: `email` (unique).

**Validation rules**:
- Email must match RFC 5321 format (enforced at API layer).
- Password minimum 8 characters (enforced at API layer; only the hash is stored).
- `timezone` must be a valid IANA timezone identifier.
- `language` must be one of the supported locales (en, he — extensible).

**State transitions**: `refresh_token_hash` is set on login/refresh, nulled on logout or token rotation.

---

## `medications`

A user's private medication catalog. Each row belongs to exactly one user. The `global_status` tracks the global catalog submission lifecycle.

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| `id` | `uuid` | PK, default `gen_random_uuid()` | |
| `user_id` | `uuid` | NOT NULL, FK → `users.id` ON DELETE CASCADE | |
| `name` | `varchar(255)` | NOT NULL | |
| `type` | `enum('pill','injection','liquid','other')` | NOT NULL | |
| `shape` | `enum('round','oval','capsule','tablet','other')` | NULLABLE | Null for non-pill types |
| `color` | `varchar(100)` | NOT NULL | Free text or palette key |
| `size_label` | `varchar(50)` | NOT NULL | e.g. "small", "0.5 cm" |
| `units_per_dose` | `smallint` | NOT NULL, CHECK > 0 | Number of units per intake |
| `constraints` | `jsonb` | NOT NULL, default `'[]'` | Array of constraint keys, see below |
| `no_eat_hours_after` | `smallint` | NULLABLE | Populated only when constraint `do_not_eat_after` is present |
| `notes` | `text` | NULLABLE | Free-text |
| `icon_spec` | `jsonb` | NOT NULL | Derived visual spec, see IconSpec below |
| `global_status` | `enum('private','pending','approved')` | NOT NULL, default `'private'` | |
| `created_at` | `timestamptz` | NOT NULL, default `now()` | |
| `updated_at` | `timestamptz` | NOT NULL, default `now()` | |

**Indexes**: `user_id`; composite `(user_id, global_status)`.

**Constraints enum values** (stored as strings in the jsonb array):
`with_food`, `after_food`, `empty_stomach`, `before_sleep`, `do_not_eat_after`

**IconSpec JSON structure**:
```json
{
  "shape": "round",
  "color": "white",
  "sizeLabel": "small",
  "units": 2,
  "isInjection": false
}
```

**State transitions for `global_status`**:
```
private ──[user submits]──► pending ──[admin approves]──► approved
                               │
                    [user withdraws or admin rejects]
                               │
                            private
```

**Validation rules**:
- `name` must be non-empty.
- `units_per_dose` must be between 1 and 99.
- `shape` is required when `type = 'pill'`; optional otherwise.
- A user cannot have two pending submissions for medications with the same `name` (enforced at application layer).
- `icon_spec` is derived server-side from the other fields; clients cannot set it directly.

---

## `global_medications`

The approved, community-visible medication catalog. Created by the admin approval action; read-only to regular users. Stores a snapshot of the approved medication data independent of the submitter's private copy.

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| `id` | `uuid` | PK, default `gen_random_uuid()` | |
| `source_medication_id` | `uuid` | NULLABLE, FK → `medications.id` ON DELETE SET NULL | Original submission; nullable so admin edits survive medication deletion |
| `submitted_by_user_id` | `uuid` | NULLABLE, FK → `users.id` ON DELETE SET NULL | Submitter reference for attribution |
| `name` | `varchar(255)` | NOT NULL | |
| `type` | `enum('pill','injection','liquid','other')` | NOT NULL | |
| `shape` | `enum('round','oval','capsule','tablet','other')` | NULLABLE | |
| `color` | `varchar(100)` | NOT NULL | |
| `size_label` | `varchar(50)` | NOT NULL | |
| `units_per_dose` | `smallint` | NOT NULL | |
| `constraints` | `jsonb` | NOT NULL | |
| `no_eat_hours_after` | `smallint` | NULLABLE | |
| `notes` | `text` | NULLABLE | |
| `icon_spec` | `jsonb` | NOT NULL | Snapshot at time of approval |
| `approved_by_user_id` | `uuid` | NOT NULL, FK → `users.id` | Admin who approved |
| `approved_at` | `timestamptz` | NOT NULL | |
| `is_active` | `boolean` | NOT NULL, default `true` | False when admin removes from catalog |
| `created_at` | `timestamptz` | NOT NULL, default `now()` | |
| `updated_at` | `timestamptz` | NOT NULL, default `now()` | |

**Indexes**: `name` (for full-text or ILIKE search); `is_active`; `submitted_by_user_id`.

**Notes**:
- `is_active = false` soft-deletes a global entry without cascading to imported private copies.
- Admins can update `name`, `icon_spec`, etc. post-approval; this does not affect any user's private copy.

---

## `global_submissions`

Tracks the lifecycle of a user's request to add their medication to the global catalog. One active submission per medication at a time.

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| `id` | `uuid` | PK, default `gen_random_uuid()` | |
| `medication_id` | `uuid` | NOT NULL, FK → `medications.id` ON DELETE CASCADE | |
| `user_id` | `uuid` | NOT NULL, FK → `users.id` ON DELETE CASCADE | |
| `status` | `enum('pending','approved','rejected','withdrawn')` | NOT NULL, default `'pending'` | |
| `rejection_reason` | `text` | NULLABLE | Set by admin on rejection |
| `submitted_at` | `timestamptz` | NOT NULL, default `now()` | |
| `resolved_at` | `timestamptz` | NULLABLE | Set when status changes from pending |
| `global_medication_id` | `uuid` | NULLABLE, FK → `global_medications.id` | Populated on approval |

**Indexes**: `medication_id`; `user_id`; `status`.

**Constraint**: Only one row per `medication_id` with `status = 'pending'` (enforced via partial unique index: `UNIQUE (medication_id) WHERE status = 'pending'`).

**State transitions**:
```
pending ──[admin approves]──► approved  (global_medication_id populated)
pending ──[admin rejects]───► rejected  (rejection_reason populated)
pending ──[user withdraws]──► withdrawn
```

---

## `schedules`

Defines when a medication should be taken. Multiple schedules per medication are allowed. All times are stored relative to the user's timezone at creation time.

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| `id` | `uuid` | PK, default `gen_random_uuid()` | |
| `medication_id` | `uuid` | NOT NULL, FK → `medications.id` ON DELETE CASCADE | |
| `user_id` | `uuid` | NOT NULL, FK → `users.id` ON DELETE CASCADE | Denormalized for efficient querying |
| `pattern_type` | `enum('specific_times','interval','days_of_week')` | NOT NULL | |
| `times_of_day` | `jsonb` | NULLABLE | Array of "HH:MM" strings, used when `pattern_type = 'specific_times'` or `'days_of_week'` |
| `interval_hours` | `smallint` | NULLABLE | Used when `pattern_type = 'interval'` |
| `days_of_week` | `jsonb` | NULLABLE | Array of day numbers 0–6 (0=Sunday), used when `pattern_type = 'days_of_week'` |
| `timezone` | `varchar(64)` | NOT NULL | User's timezone captured at creation |
| `is_active` | `boolean` | NOT NULL, default `true` | Soft disable without deletion |
| `created_at` | `timestamptz` | NOT NULL, default `now()` | |
| `updated_at` | `timestamptz` | NOT NULL, default `now()` | |

**Indexes**: `medication_id`; `user_id`; `(user_id, is_active)`.

**Validation rules per pattern_type**:
- `specific_times`: `times_of_day` must be non-empty array of valid "HH:MM" strings.
- `interval`: `interval_hours` must be between 1 and 24.
- `days_of_week`: `days_of_week` must be non-empty, values 0–6; `times_of_day` must have exactly one entry.

---

## `reminders`

Concrete upcoming (or past) reminder events derived from schedules. Created by the background worker. Each row represents one medication intake event at a specific point in time.

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| `id` | `uuid` | PK, default `gen_random_uuid()` | |
| `schedule_id` | `uuid` | NULLABLE, FK → `schedules.id` ON DELETE SET NULL | Nullable so history survives schedule deletion |
| `medication_id` | `uuid` | NULLABLE, FK → `medications.id` ON DELETE SET NULL | Same reason |
| `user_id` | `uuid` | NOT NULL, FK → `users.id` ON DELETE CASCADE | |
| `medication_name` | `varchar(255)` | NOT NULL | Snapshot at creation time |
| `dosage` | `smallint` | NOT NULL | Units per dose, snapshot |
| `constraints_snapshot` | `jsonb` | NOT NULL | Constraint keys, snapshot |
| `icon_spec_snapshot` | `jsonb` | NOT NULL | IconSpec, snapshot |
| `scheduled_at` | `timestamptz` | NOT NULL | UTC datetime of the reminder |
| `status` | `enum('pending','sent','cancelled')` | NOT NULL, default `'pending'` | |
| `created_at` | `timestamptz` | NOT NULL, default `now()` | |

**Indexes**: `(user_id, scheduled_at, status)` — primary query pattern for the reminders list; `(schedule_id, scheduled_at)` — unique constraint to prevent duplicate generation.

**Unique constraint**: `UNIQUE (schedule_id, scheduled_at)` — the background worker uses this to safely upsert without creating duplicates.

**State transitions**:
```
pending ──[email sent or time reached]──► sent
pending ──[schedule/medication deleted]──► cancelled
```

---

## `password_reset_tokens`

Tracks one-time password reset links. Separate table so reset state never pollutes the users table.

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| `id` | `uuid` | PK, default `gen_random_uuid()` | |
| `user_id` | `uuid` | NOT NULL, FK → `users.id` ON DELETE CASCADE | |
| `token_hash` | `text` | NOT NULL, UNIQUE | SHA-256 of the raw token sent in the email |
| `expires_at` | `timestamptz` | NOT NULL | 24 hours from creation |
| `used_at` | `timestamptz` | NULLABLE | Set when token is consumed |
| `created_at` | `timestamptz` | NOT NULL, default `now()` | |

**Cleanup**: Expired and used tokens are deleted by a periodic job (piggyback on the reminder cron).

---

## Entity Relationship Summary

```
users
  ├── medications (1:N, user_id)
  │     ├── global_submissions (1:1 active, medication_id)
  │     │     └── global_medications (1:1 on approval)
  │     └── schedules (1:N, medication_id)
  │           └── reminders (1:N, schedule_id)
  └── password_reset_tokens (1:N, user_id)
```

---

## Notes on Multi-Tenancy

The schema is multi-tenant ready at the user level. Future family/organization tenancy can be introduced by adding a `tenant_id` to `users` and propagating it as a filter on all queries. No schema breaking changes are required — only new columns and indexes.
