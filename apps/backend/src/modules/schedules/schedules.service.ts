import { Injectable, NotFoundException, Inject, UnprocessableEntityException } from '@nestjs/common';
import { eq, and } from 'drizzle-orm';
import { DRIZZLE, DrizzleDb } from '../../db/drizzle.module';
import { schedules, medications, reminders, users } from '../../db/schema';
import { humanReadableSchedule } from '@primecarehuib/shared';
import type { CreateScheduleDto, UpdateScheduleDto, TimeSlot, DailyDoseEntry } from '@primecarehuib/shared';

@Injectable()
export class SchedulesService {
  constructor(@Inject(DRIZZLE) private readonly db: DrizzleDb) {}

  private addHumanReadable(schedule: typeof schedules.$inferSelect) {
    return {
      ...schedule,
      humanReadable: humanReadableSchedule({
        patternType: schedule.patternType,
        timeSlots: schedule.timeSlots as TimeSlot[] | null,
        intervalHours: schedule.intervalHours,
        intervalDosage: schedule.intervalDosage,
        daysOfWeek: schedule.daysOfWeek as number[] | null,
      }),
    };
  }

  private async ensureMedicationOwnership(userId: string, medicationId: string) {
    const [med] = await this.db
      .select()
      .from(medications)
      .where(and(eq(medications.id, medicationId), eq(medications.userId, userId)))
      .limit(1);
    if (!med) throw new NotFoundException('Medication not found');
    return med;
  }

  async findAllForMedication(userId: string, medicationId: string) {
    await this.ensureMedicationOwnership(userId, medicationId);
    const rows = await this.db
      .select()
      .from(schedules)
      .where(and(eq(schedules.medicationId, medicationId), eq(schedules.userId, userId)))
      .orderBy(schedules.createdAt);
    return rows.map((s) => this.addHumanReadable(s));
  }

  async create(userId: string, medicationId: string, dto: CreateScheduleDto) {
    const med = await this.ensureMedicationOwnership(userId, medicationId);

    const values: typeof schedules.$inferInsert = {
      medicationId,
      userId,
      patternType: dto.patternType,
      timezone: dto.timezone ?? 'UTC',
      timeSlots: null,
      intervalHours: null,
      intervalDosage: null,
      daysOfWeek: null,
    };

    if (dto.patternType === 'specific_times') {
      values.timeSlots = dto.timeSlots;
    } else if (dto.patternType === 'interval') {
      values.intervalHours = dto.intervalHours;
      values.intervalDosage = dto.intervalDosage;
    } else if (dto.patternType === 'days_of_week') {
      values.timeSlots = dto.timeSlots;
      values.daysOfWeek = dto.daysOfWeek;
    } else {
      throw new UnprocessableEntityException('Invalid pattern type');
    }

    const [created] = await this.db.insert(schedules).values(values).returning();
    return this.addHumanReadable(created);
  }

  async update(userId: string, medicationId: string, scheduleId: string, dto: UpdateScheduleDto) {
    await this.ensureMedicationOwnership(userId, medicationId);
    const [existing] = await this.db
      .select()
      .from(schedules)
      .where(
        and(
          eq(schedules.id, scheduleId),
          eq(schedules.medicationId, medicationId),
          eq(schedules.userId, userId),
        ),
      )
      .limit(1);
    if (!existing) throw new NotFoundException('Schedule not found');

    const [updated] = await this.db
      .update(schedules)
      .set({
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
        ...(dto.timeSlots !== undefined && { timeSlots: dto.timeSlots }),
        ...(dto.intervalHours !== undefined && { intervalHours: dto.intervalHours }),
        ...(dto.intervalDosage !== undefined && { intervalDosage: dto.intervalDosage }),
        ...(dto.daysOfWeek !== undefined && { daysOfWeek: dto.daysOfWeek }),
        ...(dto.timezone !== undefined && { timezone: dto.timezone }),
        updatedAt: new Date(),
      })
      .where(eq(schedules.id, scheduleId))
      .returning();
    return this.addHumanReadable(updated);
  }

  async delete(userId: string, medicationId: string, scheduleId: string) {
    await this.ensureMedicationOwnership(userId, medicationId);
    const [existing] = await this.db
      .select()
      .from(schedules)
      .where(
        and(
          eq(schedules.id, scheduleId),
          eq(schedules.medicationId, medicationId),
          eq(schedules.userId, userId),
        ),
      )
      .limit(1);
    if (!existing) throw new NotFoundException('Schedule not found');

    await this.db
      .update(reminders)
      .set({ status: 'cancelled', updatedAt: new Date() })
      .where(and(eq(reminders.scheduleId, scheduleId), eq(reminders.status, 'pending')));

    await this.db.delete(schedules).where(eq(schedules.id, scheduleId));
    return { message: 'Schedule deleted' };
  }

  async getTodayDoses(userId: string): Promise<DailyDoseEntry[]> {
    // Get user's timezone
    const [user] = await this.db.select().from(users).where(eq(users.id, userId)).limit(1);
    const userTz = user?.timezone ?? 'UTC';

    // Get all active schedules with medication info
    const rows = await this.db
      .select({
        schedule: schedules,
        medicationName: medications.name,
        iconSpec: medications.iconSpec,
      })
      .from(schedules)
      .innerJoin(medications, eq(schedules.medicationId, medications.id))
      .where(and(eq(schedules.userId, userId), eq(schedules.isActive, true)));

    const nowUtc = new Date();

    // Get today's local date components in user's timezone
    const todayLocal = new Intl.DateTimeFormat('en-US', {
      timeZone: userTz,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(nowUtc);

    const get = (type: string) =>
      Number(todayLocal.find((p) => p.type === type)?.value ?? 0);
    const localHour = get('hour');
    const localMinute = get('minute');
    const currentMinutes = localHour * 60 + localMinute;

    const entries: DailyDoseEntry[] = [];

    for (const row of rows) {
      const s = row.schedule;

      if (s.patternType === 'specific_times') {
        const slots = (s.timeSlots as TimeSlot[] | null) ?? [];
        for (const slot of slots) {
          if (!isScheduledToday(s, userTz, nowUtc)) continue;
          const [slotHour, slotMin] = slot.time.split(':').map(Number);
          const slotMinutes = slotHour * 60 + slotMin;
          entries.push({
            scheduledTime: slot.time,
            medicationId: s.medicationId,
            medicationName: row.medicationName,
            iconSpec: row.iconSpec,
            dosage: slot.dosage,
            isPast: slotMinutes < currentMinutes,
          });
        }
      } else if (s.patternType === 'days_of_week') {
        const todayDow = getTodayDow(userTz, nowUtc);
        const days = (s.daysOfWeek as number[] | null) ?? [];
        if (!days.includes(todayDow)) continue;
        const slots = (s.timeSlots as TimeSlot[] | null) ?? [];
        for (const slot of slots) {
          const [slotHour, slotMin] = slot.time.split(':').map(Number);
          const slotMinutes = slotHour * 60 + slotMin;
          entries.push({
            scheduledTime: slot.time,
            medicationId: s.medicationId,
            medicationName: row.medicationName,
            iconSpec: row.iconSpec,
            dosage: slot.dosage,
            isPast: slotMinutes < currentMinutes,
          });
        }
      } else if (s.patternType === 'interval') {
        // Compute upcoming interval times for today
        const intervalMs = (s.intervalHours ?? 1) * 3600_000;
        const dosage = s.intervalDosage ?? 1;
        // Get start of today in UTC
        const todayStartUtc = getTodayStartUtc(userTz, nowUtc);
        const todayEndUtc = new Date(todayStartUtc.getTime() + 86_400_000);
        let cur = new Date(Math.ceil(todayStartUtc.getTime() / intervalMs) * intervalMs);
        while (cur < todayEndUtc) {
          const localTime = toLocalHHMM(cur, userTz);
          const [slotHour, slotMin] = localTime.split(':').map(Number);
          const slotMinutes = slotHour * 60 + slotMin;
          entries.push({
            scheduledTime: localTime,
            medicationId: s.medicationId,
            medicationName: row.medicationName,
            iconSpec: row.iconSpec,
            dosage,
            isPast: slotMinutes < currentMinutes,
          });
          cur = new Date(cur.getTime() + intervalMs);
        }
      }
    }

    return entries.sort((a, b) => a.scheduledTime.localeCompare(b.scheduledTime));
  }
}

function isScheduledToday(
  _schedule: typeof schedules.$inferSelect,
  _tz: string,
  _now: Date,
): boolean {
  // specific_times schedules fire every day — always true
  return true;
}

function getTodayDow(tz: string, now: Date): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    weekday: 'short',
  }).formatToParts(now);
  const dayMap: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  return dayMap[parts.find((p) => p.type === 'weekday')?.value ?? 'Sun'] ?? 0;
}

function getTodayStartUtc(tz: string, now: Date): Date {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour12: false,
  }).formatToParts(now);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  const year = get('year');
  const month = get('month') - 1;
  const day = get('day');
  // Midnight local time = approximate UTC
  const approx = new Date(Date.UTC(year, month, day, 0, 0, 0));
  const localMidnight = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(approx);
  const gh = (type: string) => Number(localMidnight.find((p) => p.type === type)?.value ?? 0);
  const offsetMs = (gh('hour') * 60 + gh('minute')) * 60_000;
  return new Date(approx.getTime() - offsetMs);
}

function toLocalHHMM(utc: Date, tz: string): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(utc);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '00';
  return `${get('hour').padStart(2, '0')}:${get('minute').padStart(2, '0')}`;
}
