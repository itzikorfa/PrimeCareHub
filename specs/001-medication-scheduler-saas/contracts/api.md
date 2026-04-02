# API Contract: PrimeCareHub REST API

**Base URL**: `/api/v1`
**Auth**: `Authorization: Bearer <access_token>` on all protected endpoints
**Content-Type**: `application/json` on all request/response bodies
**Versioning**: URL-based (`/v1`). Breaking changes bump to `/v2`.

---

## Conventions

- All IDs are UUIDs.
- All timestamps are ISO 8601 UTC strings.
- Errors follow: `{ "statusCode": N, "message": "...", "error": "..." }`
- Pagination (where noted): `?limit=20&offset=0` query params; response includes `{ data: [...], total: N }`.
- `401 Unauthorized` — missing or invalid access token.
- `403 Forbidden` — authenticated but insufficient role/ownership.
- `422 Unprocessable Entity` — validation failure (includes field errors array).

---

## Auth

### POST `/auth/register`

Create a new user account.

**Request**:
```json
{
  "email": "user@example.com",
  "password": "Minimum8chars",
  "timezone": "Asia/Jerusalem",
  "language": "en"
}
```

**Response `201`**:
```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "timezone": "Asia/Jerusalem",
    "language": "en",
    "emailNotifications": true,
    "role": "user",
    "createdAt": "2026-03-28T10:00:00Z"
  },
  "accessToken": "eyJ..."
}
```
*(Refresh token set as `HttpOnly` cookie `refresh_token` on web; also returned in body for native clients as `refreshToken`.)*

**Errors**: `409` email already taken; `422` validation.

---

### POST `/auth/login`

```json
{ "email": "user@example.com", "password": "Minimum8chars" }
```

**Response `200`**: Same shape as `/auth/register` 201.

**Errors**: `401` invalid credentials.

---

### POST `/auth/logout` *(protected)*

Invalidates current refresh token. No request body.

**Response `204`**: No content. Clears `refresh_token` cookie.

---

### POST `/auth/refresh`

Issue new access token using refresh token.

**Web**: Refresh token read from `HttpOnly` cookie automatically.
**Native**: `{ "refreshToken": "..." }` in body.

**Response `200`**:
```json
{ "accessToken": "eyJ...", "refreshToken": "..." }
```

**Errors**: `401` invalid or expired refresh token.

---

### POST `/auth/forgot-password`

```json
{ "email": "user@example.com" }
```

**Response `200`**: Always `{ "message": "If that email exists, a reset link was sent." }` (no enumeration).

---

### POST `/auth/reset-password`

```json
{ "token": "<raw-reset-token>", "newPassword": "NewPass123" }
```

**Response `200`**: `{ "message": "Password updated." }`

**Errors**: `400` token expired or already used; `422` password too short.

---

## Users (Profile)

### GET `/users/me` *(protected)*

**Response `200`**:
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "timezone": "Asia/Jerusalem",
  "language": "en",
  "emailNotifications": true,
  "role": "user",
  "createdAt": "2026-03-28T10:00:00Z"
}
```

---

### PATCH `/users/me` *(protected)*

Update profile fields. All fields optional.

**Request**:
```json
{
  "timezone": "America/New_York",
  "language": "he",
  "emailNotifications": false
}
```

**Response `200`**: Full user object (same as GET).

**Errors**: `422` invalid timezone or language.

---

## Medications

### GET `/medications` *(protected)*

Returns the authenticated user's private medication list.

**Response `200`**:
```json
{
  "data": [
    {
      "id": "uuid",
      "name": "Metformin",
      "type": "pill",
      "shape": "round",
      "color": "white",
      "sizeLabel": "small",
      "unitsPerDose": 2,
      "constraints": ["with_food"],
      "noEatHoursAfter": null,
      "notes": null,
      "iconSpec": { "shape": "round", "color": "white", "sizeLabel": "small", "units": 2, "isInjection": false },
      "globalStatus": "private",
      "createdAt": "2026-03-28T10:00:00Z",
      "updatedAt": "2026-03-28T10:00:00Z"
    }
  ],
  "total": 1
}
```

---

### POST `/medications` *(protected)*

Create a new private medication. `iconSpec` is derived server-side; clients must not send it.

**Request**:
```json
{
  "name": "Metformin",
  "type": "pill",
  "shape": "round",
  "color": "white",
  "sizeLabel": "small",
  "unitsPerDose": 2,
  "constraints": ["with_food"],
  "noEatHoursAfter": null,
  "notes": "Take after dinner"
}
```

**Response `201`**: Full medication object.

**Errors**: `422` validation.

---

### GET `/medications/:id` *(protected)*

**Response `200`**: Full medication object + embedded `schedules` array.

```json
{
  "id": "uuid",
  "...": "all medication fields",
  "schedules": [
    {
      "id": "uuid",
      "patternType": "specific_times",
      "timesOfDay": ["08:00", "20:00"],
      "intervalHours": null,
      "daysOfWeek": null,
      "timezone": "Asia/Jerusalem",
      "isActive": true,
      "humanReadable": "Every day at 08:00 and 20:00",
      "createdAt": "2026-03-28T10:00:00Z"
    }
  ]
}
```

**Errors**: `404` not found or not owned by user.

---

### PATCH `/medications/:id` *(protected)*

Partial update. Same field set as POST. `iconSpec` is re-derived server-side.

**Response `200`**: Full medication object.

**Errors**: `404`; `422`.

---

### DELETE `/medications/:id` *(protected)*

Deletes medication, cascades to schedules; cancels pending reminders; withdraws any pending global submission.

**Response `204`**: No content.

---

### POST `/medications/:id/submit-global` *(protected)*

Submit medication for global catalog approval.

**Request**: No body.

**Response `201`**:
```json
{
  "submissionId": "uuid",
  "status": "pending",
  "submittedAt": "2026-03-28T10:00:00Z"
}
```

**Errors**: `400` already has a pending submission; `404` medication not found or not owned; `409` medication already approved.

---

### DELETE `/medications/:id/withdraw-global` *(protected)*

Withdraw a pending global submission.

**Response `204`**: No content. Medication `globalStatus` reverts to `private`.

**Errors**: `400` no pending submission exists; `404`.

---

## Global Catalog

### GET `/global-medications` *(protected)*

Search approved global medications.

**Query params**: `?q=metformin&limit=20&offset=0`

**Response `200`**:
```json
{
  "data": [
    {
      "id": "uuid",
      "name": "Metformin",
      "type": "pill",
      "iconSpec": { "shape": "round", "color": "white", "sizeLabel": "small", "units": 1, "isInjection": false },
      "approvedAt": "2026-03-28T10:00:00Z"
    }
  ],
  "total": 1
}
```

---

### POST `/global-medications/:id/import` *(protected)*

Import an approved global medication into the authenticated user's private catalog.

**Request**: No body.

**Response `201`**: Full private medication object (pre-filled from global entry, `globalStatus: "private"`).

**Errors**: `404` global medication not found or inactive.

---

## Schedules

### POST `/medications/:medicationId/schedules` *(protected)*

**Request**:
```json
{
  "patternType": "specific_times",
  "timesOfDay": ["08:00", "20:00"],
  "intervalHours": null,
  "daysOfWeek": null
}
```

**Response `201`**:
```json
{
  "id": "uuid",
  "medicationId": "uuid",
  "patternType": "specific_times",
  "timesOfDay": ["08:00", "20:00"],
  "intervalHours": null,
  "daysOfWeek": null,
  "timezone": "Asia/Jerusalem",
  "isActive": true,
  "humanReadable": "Every day at 08:00 and 20:00",
  "createdAt": "2026-03-28T10:00:00Z"
}
```

**Errors**: `404` medication not found; `422` pattern validation.

---

### PATCH `/medications/:medicationId/schedules/:scheduleId` *(protected)*

Partial update of schedule fields.

**Response `200`**: Full schedule object.

---

### DELETE `/medications/:medicationId/schedules/:scheduleId` *(protected)*

**Response `204`**: Cancels all pending reminders for this schedule.

---

## Reminders

### GET `/reminders` *(protected)*

Returns upcoming reminders for the authenticated user, sorted chronologically.

**Query params**: `?from=<ISO8601>&to=<ISO8601>` (defaults: now to now+48h)

**Response `200`**:
```json
{
  "data": [
    {
      "id": "uuid",
      "medicationName": "Metformin",
      "dosage": 2,
      "constraintsSnapshot": ["with_food"],
      "iconSpecSnapshot": { "shape": "round", "color": "white", "sizeLabel": "small", "units": 2, "isInjection": false },
      "scheduledAt": "2026-03-29T05:00:00Z",
      "status": "pending"
    }
  ],
  "total": 1
}
```

---

## Admin

All admin endpoints require `role = 'admin'`. Returns `403` for regular users.

### GET `/admin/submissions` *(admin)*

Lists all pending global submissions.

**Query params**: `?status=pending&limit=20&offset=0`

**Response `200`**:
```json
{
  "data": [
    {
      "id": "uuid",
      "medicationId": "uuid",
      "medicationName": "Metformin",
      "iconSpec": { "...": "..." },
      "submittedByEmail": "user@example.com",
      "submittedAt": "2026-03-28T10:00:00Z",
      "status": "pending"
    }
  ],
  "total": 1
}
```

---

### POST `/admin/submissions/:id/approve` *(admin)*

Approve a pending submission. Creates a `global_medications` record.

**Request**: No body.

**Response `200`**:
```json
{
  "globalMedicationId": "uuid",
  "approvedAt": "2026-03-28T10:00:00Z"
}
```

**Errors**: `404`; `400` submission not in pending state.

---

### POST `/admin/submissions/:id/reject` *(admin)*

```json
{ "reason": "Duplicate of existing entry 'Metformin 500mg'" }
```

**Response `200`**: `{ "message": "Submission rejected." }`

**Errors**: `404`; `400` not in pending state.

---

### DELETE `/admin/global-medications/:id` *(admin)*

Soft-deletes (sets `is_active = false`) an approved global medication. Does not affect imported private copies.

**Response `204`**: No content.

**Errors**: `404`.
