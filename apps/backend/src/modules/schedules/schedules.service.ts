import { Injectable, NotFoundException, Inject, UnprocessableEntityException } from '@nestjs/common';
import { eq, and } from 'drizzle-orm';
import { DRIZZLE, DrizzleDb } from '../../db/drizzle.module';
import { schedules, medications, reminders } from '../../db/schema';
import { humanReadableSchedule } from '@primecarehuib/shared';
import type { CreateScheduleDto, UpdateScheduleDto } from '@primecarehuib/shared';

@Injectable()
export class SchedulesService {
  constructor(@Inject(DRIZZLE) private readonly db: DrizzleDb) {}

  private addHumanReadable(schedule: typeof schedules.$inferSelect) {
    return {
      ...schedule,
      humanReadable: humanReadableSchedule({
        patternType: schedule.patternType,
        timesOfDay: schedule.timesOfDay as string[] | null,
        intervalHours: schedule.intervalHours,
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
      timezone: dto.timezone ?? med.userId, // fallback, will be user tz in reality
      timesOfDay: null,
      intervalHours: null,
      daysOfWeek: null,
    };

    if (dto.patternType === 'specific_times') {
      values.timesOfDay = dto.timesOfDay;
    } else if (dto.patternType === 'interval') {
      values.intervalHours = dto.intervalHours;
    } else if (dto.patternType === 'days_of_week') {
      values.timesOfDay = dto.timesOfDay;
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
        ...(dto.timesOfDay !== undefined && { timesOfDay: dto.timesOfDay }),
        ...(dto.intervalHours !== undefined && { intervalHours: dto.intervalHours }),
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

    // Cancel all pending reminders for this schedule
    await this.db
      .update(reminders)
      .set({ status: 'cancelled', updatedAt: new Date() })
      .where(and(eq(reminders.scheduleId, scheduleId), eq(reminders.status, 'pending')));

    await this.db.delete(schedules).where(eq(schedules.id, scheduleId));
    return { message: 'Schedule deleted' };
  }
}
