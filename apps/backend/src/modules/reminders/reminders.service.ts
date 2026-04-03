import { Injectable, Inject } from '@nestjs/common';
import { and, eq, between } from 'drizzle-orm';
import { DRIZZLE, DrizzleDb } from '../../db/drizzle.module';
import { reminders } from '../../db/schema';

@Injectable()
export class RemindersService {
  constructor(@Inject(DRIZZLE) private readonly db: DrizzleDb) {}

  async getUpcomingReminders(userId: string, from: Date, to: Date) {
    return this.db
      .select()
      .from(reminders)
      .where(
        and(
          eq(reminders.userId, userId),
          eq(reminders.status, 'pending'),
          between(reminders.scheduledAt, from, to),
        ),
      )
      .orderBy(reminders.scheduledAt);
  }
}
