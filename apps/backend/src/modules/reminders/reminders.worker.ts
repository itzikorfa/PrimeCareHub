import { Injectable, Inject, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { eq, lte, and } from 'drizzle-orm';
import { sql } from 'drizzle-orm';
import { DRIZZLE, DrizzleDb } from '../../db/drizzle.module';
import { schedules, reminders, medications, users, passwordResetTokens } from '../../db/schema';
import { getNextOccurrences } from './schedule.utils';
import { humanReadableSchedule } from '@primecarehuib/shared';

@Injectable()
export class RemindersWorker {
  private readonly logger = new Logger(RemindersWorker.name);

  constructor(@Inject(DRIZZLE) private readonly db: DrizzleDb) {}

  @Cron(CronExpression.EVERY_10_MINUTES)
  async generateUpcomingReminders() {
    this.logger.log('Running reminder generation job…');
    const now = new Date();
    const windowEnd = new Date(now.getTime() + 30 * 60_000); // next 30 min

    // Fetch all active schedules with their medications and user info
    const rows = await this.db
      .select({
        schedule: schedules,
        medication: medications,
        userEmail: users.email,
        userTimezone: users.timezone,
      })
      .from(schedules)
      .innerJoin(medications, eq(schedules.medicationId, medications.id))
      .innerJoin(users, eq(schedules.userId, users.id))
      .where(eq(schedules.isActive, true));

    let created = 0;
    for (const { schedule, medication, userEmail, userTimezone } of rows) {
      const sched = {
        ...schedule,
        timezone: schedule.timezone || userTimezone,
      };

      const occurrences = getNextOccurrences(sched, now, windowEnd);

      for (const scheduledAt of occurrences) {
        const dosageSummary = `Take ${medication.unitsPerDose} ${medication.type}${medication.unitsPerDose > 1 ? 's' : ''}`;
        try {
          await this.db
            .insert(reminders)
            .values({
              scheduleId: schedule.id,
              userId: schedule.userId,
              scheduledAt,
              iconSpecSnapshot: medication.iconSpec,
              medicationName: medication.name,
              dosageSummary,
            })
            .onConflictDoNothing();
          created++;
        } catch {
          // unique conflict — already exists
        }
      }
    }

    // Mark due reminders as sent
    const due = await this.db
      .select({
        reminder: reminders,
        userEmail: users.email,
      })
      .from(reminders)
      .innerJoin(users, eq(reminders.userId, users.id))
      .where(and(eq(reminders.status, 'pending'), lte(reminders.scheduledAt, now)));

    for (const { reminder, userEmail } of due) {
      this.logger.log(
        `REMINDER: ${userEmail} — ${reminder.medicationName} at ${reminder.scheduledAt.toISOString()}`,
      );
      await this.db
        .update(reminders)
        .set({ status: 'sent', updatedAt: new Date() })
        .where(eq(reminders.id, reminder.id));
    }

    // Cleanup expired password reset tokens
    await this.db.delete(passwordResetTokens).where(lte(passwordResetTokens.expiresAt, now));

    this.logger.log(`Done: ${created} reminders queued, ${due.length} sent.`);
  }
}
