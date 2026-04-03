import {
  pgTable,
  pgEnum,
  uuid,
  varchar,
  text,
  boolean,
  smallint,
  real,
  jsonb,
  timestamp,
  unique,
  uniqueIndex,
} from 'drizzle-orm/pg-core';
import { relations, sql } from 'drizzle-orm';

// ─── Enums ────────────────────────────────────────────────────────────────────

export const userRoleEnum = pgEnum('user_role', ['user', 'admin']);

export const medicationTypeEnum = pgEnum('medication_type', [
  'pill',
  'injection',
  'liquid',
  'other',
]);

export const medicationShapeEnum = pgEnum('medication_shape', [
  'round',
  'oval',
  'capsule',
  'tablet',
  'other',
]);

export const globalStatusEnum = pgEnum('global_status', [
  'private',
  'pending',
  'approved',
]);

export const schedulePatternEnum = pgEnum('schedule_pattern', [
  'specific_times',
  'interval',
  'days_of_week',
]);

export const reminderStatusEnum = pgEnum('reminder_status', [
  'pending',
  'sent',
  'cancelled',
]);

export const submissionStatusEnum = pgEnum('submission_status', [
  'pending',
  'approved',
  'rejected',
  'withdrawn',
]);

// ─── users ────────────────────────────────────────────────────────────────────

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  role: userRoleEnum('role').notNull().default('user'),
  timezone: varchar('timezone', { length: 64 }).notNull().default('UTC'),
  language: varchar('language', { length: 10 }).notNull().default('en'),
  emailNotifications: boolean('email_notifications').notNull().default(true),
  refreshTokenHash: text('refresh_token_hash'),
  refreshTokenExpiresAt: timestamp('refresh_token_expires_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

// ─── medications ──────────────────────────────────────────────────────────────

export const medications = pgTable('medications', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  name: varchar('name', { length: 255 }).notNull(),
  type: medicationTypeEnum('type').notNull(),
  shape: medicationShapeEnum('shape'),
  color: varchar('color', { length: 50 }).notNull(),
  sizeLabel: varchar('size_label', { length: 50 }).notNull(),
  unitsPerDose: smallint('units_per_dose').notNull().default(1),
  constraints: jsonb('constraints').notNull().default(sql`'[]'::jsonb`),
  noEatHoursAfter: smallint('no_eat_hours_after'),
  notes: text('notes'),
  iconSpec: jsonb('icon_spec').notNull(),
  globalStatus: globalStatusEnum('global_status').notNull().default('private'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

// ─── global_medications ───────────────────────────────────────────────────────

export const globalMedications = pgTable('global_medications', {
  id: uuid('id').primaryKey().defaultRandom(),
  sourceMedicationId: uuid('source_medication_id').references(() => medications.id, {
    onDelete: 'set null',
  }),
  submittedByUserId: uuid('submitted_by_user_id').references(() => users.id, {
    onDelete: 'set null',
  }),
  approvedByUserId: uuid('approved_by_user_id').references(() => users.id, {
    onDelete: 'set null',
  }),
  approvedAt: timestamp('approved_at', { withTimezone: true }),
  isActive: boolean('is_active').notNull().default(true),
  // Snapshot of medication fields at approval time
  name: varchar('name', { length: 255 }).notNull(),
  type: medicationTypeEnum('type').notNull(),
  shape: medicationShapeEnum('shape'),
  color: varchar('color', { length: 50 }).notNull(),
  sizeLabel: varchar('size_label', { length: 50 }).notNull(),
  unitsPerDose: smallint('units_per_dose').notNull().default(1),
  constraints: jsonb('constraints').notNull().default(sql`'[]'::jsonb`),
  noEatHoursAfter: smallint('no_eat_hours_after'),
  notes: text('notes'),
  iconSpec: jsonb('icon_spec').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

// ─── global_submissions ───────────────────────────────────────────────────────

export const globalSubmissions = pgTable(
  'global_submissions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    medicationId: uuid('medication_id')
      .notNull()
      .references(() => medications.id, { onDelete: 'cascade' }),
    submittedByUserId: uuid('submitted_by_user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    status: submissionStatusEnum('status').notNull().default('pending'),
    reviewedByUserId: uuid('reviewed_by_user_id').references(() => users.id, {
      onDelete: 'set null',
    }),
    reviewedAt: timestamp('reviewed_at', { withTimezone: true }),
    reviewNotes: text('review_notes'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    // Only one pending submission per medication at a time
    pendingIdx: uniqueIndex('global_submissions_medication_pending_idx')
      .on(t.medicationId)
      .where(sql`${t.status} = 'pending'`),
  }),
);

// ─── schedules ────────────────────────────────────────────────────────────────

export const schedules = pgTable('schedules', {
  id: uuid('id').primaryKey().defaultRandom(),
  medicationId: uuid('medication_id')
    .notNull()
    .references(() => medications.id, { onDelete: 'cascade' }),
  userId: uuid('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  patternType: schedulePatternEnum('pattern_type').notNull(),
  timeSlots: jsonb('time_slots'), // {time: string, dosage: number}[] for specific_times and days_of_week
  intervalHours: smallint('interval_hours'),
  intervalDosage: real('interval_dosage'), // dosage per occurrence for interval pattern
  daysOfWeek: jsonb('days_of_week'), // number[] 0-6
  timezone: varchar('timezone', { length: 64 }).notNull().default('UTC'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

// ─── reminders ────────────────────────────────────────────────────────────────

export const reminders = pgTable(
  'reminders',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    scheduleId: uuid('schedule_id')
      .notNull()
      .references(() => schedules.id, { onDelete: 'cascade' }),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    scheduledAt: timestamp('scheduled_at', { withTimezone: true }).notNull(),
    status: reminderStatusEnum('status').notNull().default('pending'),
    iconSpecSnapshot: jsonb('icon_spec_snapshot').notNull(),
    medicationName: varchar('medication_name', { length: 255 }).notNull(),
    dosageSummary: text('dosage_summary').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    scheduleTimeUnique: unique('reminders_schedule_time_idx').on(t.scheduleId, t.scheduledAt),
  }),
);

// ─── password_reset_tokens ────────────────────────────────────────────────────

export const passwordResetTokens = pgTable('password_reset_tokens', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  tokenHash: text('token_hash').notNull().unique(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  usedAt: timestamp('used_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

// ─── Relations ────────────────────────────────────────────────────────────────

export const usersRelations = relations(users, ({ many }) => ({
  medications: many(medications),
  schedules: many(schedules),
  reminders: many(reminders),
  passwordResetTokens: many(passwordResetTokens),
  globalSubmissions: many(globalSubmissions),
}));

export const medicationsRelations = relations(medications, ({ one, many }) => ({
  user: one(users, { fields: [medications.userId], references: [users.id] }),
  schedules: many(schedules),
  globalSubmissions: many(globalSubmissions),
}));

export const schedulesRelations = relations(schedules, ({ one, many }) => ({
  medication: one(medications, { fields: [schedules.medicationId], references: [medications.id] }),
  user: one(users, { fields: [schedules.userId], references: [users.id] }),
  reminders: many(reminders),
}));

export const remindersRelations = relations(reminders, ({ one }) => ({
  schedule: one(schedules, { fields: [reminders.scheduleId], references: [schedules.id] }),
  user: one(users, { fields: [reminders.userId], references: [users.id] }),
}));

export const globalSubmissionsRelations = relations(globalSubmissions, ({ one }) => ({
  medication: one(medications, {
    fields: [globalSubmissions.medicationId],
    references: [medications.id],
  }),
  submittedBy: one(users, {
    fields: [globalSubmissions.submittedByUserId],
    references: [users.id],
  }),
}));
