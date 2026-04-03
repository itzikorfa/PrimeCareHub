import { Injectable, NotFoundException, ConflictException, Inject } from '@nestjs/common';
import { eq, and } from 'drizzle-orm';
import { DRIZZLE, DrizzleDb } from '../../db/drizzle.module';
import { medications, globalSubmissions, schedules } from '../../db/schema';
import { humanReadableSchedule } from '@primecarehuib/shared';
import { deriveIconSpec } from '../../common/utils/icon-spec.util';
import type { CreateMedicationDto, UpdateMedicationDto } from '@primecarehuib/shared';

@Injectable()
export class MedicationsService {
  constructor(@Inject(DRIZZLE) private readonly db: DrizzleDb) {}

  async findAll(userId: string) {
    return this.db
      .select()
      .from(medications)
      .where(eq(medications.userId, userId))
      .orderBy(medications.createdAt);
  }

  async findOne(userId: string, id: string) {
    const [med] = await this.db
      .select()
      .from(medications)
      .where(and(eq(medications.id, id), eq(medications.userId, userId)))
      .limit(1);
    if (!med) throw new NotFoundException('Medication not found');

    const scheduleRows = await this.db
      .select()
      .from(schedules)
      .where(and(eq(schedules.medicationId, id), eq(schedules.userId, userId)))
      .orderBy(schedules.createdAt);

    return {
      ...med,
      schedules: scheduleRows.map((s) => ({
        ...s,
        humanReadable: humanReadableSchedule({
          patternType: s.patternType,
          timeSlots: s.timeSlots as import('@primecarehuib/shared').TimeSlot[] | null,
          intervalHours: s.intervalHours,
          intervalDosage: s.intervalDosage,
          daysOfWeek: s.daysOfWeek as number[] | null,
        }),
      })),
    };
  }

  async create(userId: string, dto: CreateMedicationDto) {
    const iconSpec = deriveIconSpec({
      type: dto.type,
      shape: dto.shape ?? null,
      color: dto.color,
      sizeLabel: dto.sizeLabel,
      unitsPerDose: dto.unitsPerDose ?? 1,
    });

    const [med] = await this.db
      .insert(medications)
      .values({
        userId,
        name: dto.name,
        type: dto.type,
        shape: dto.shape ?? null,
        color: dto.color,
        sizeLabel: dto.sizeLabel,
        unitsPerDose: dto.unitsPerDose ?? 1,
        constraints: dto.constraints ?? [],
        noEatHoursAfter: dto.noEatHoursAfter ?? null,
        notes: dto.notes ?? null,
        iconSpec,
      })
      .returning();
    return med;
  }

  async update(userId: string, id: string, dto: UpdateMedicationDto) {
    const existing = await this.findOne(userId, id);

    const merged = { ...existing, ...dto };
    const iconSpec = deriveIconSpec({
      type: merged.type,
      shape: merged.shape ?? null,
      color: merged.color,
      sizeLabel: merged.sizeLabel,
      unitsPerDose: merged.unitsPerDose ?? 1,
    });

    const [updated] = await this.db
      .update(medications)
      .set({
        ...dto,
        iconSpec,
        updatedAt: new Date(),
      })
      .where(and(eq(medications.id, id), eq(medications.userId, userId)))
      .returning();
    return updated;
  }

  async delete(userId: string, id: string) {
    await this.findOne(userId, id);
    // Withdraw any pending global submission first
    await this.db
      .update(globalSubmissions)
      .set({ status: 'withdrawn', updatedAt: new Date() })
      .where(
        and(eq(globalSubmissions.medicationId, id), eq(globalSubmissions.status, 'pending')),
      );
    await this.db
      .delete(medications)
      .where(and(eq(medications.id, id), eq(medications.userId, userId)));
  }

  async submitGlobal(userId: string, id: string) {
    const med = await this.findOne(userId, id);

    const [existing] = await this.db
      .select()
      .from(globalSubmissions)
      .where(and(eq(globalSubmissions.medicationId, id), eq(globalSubmissions.status, 'pending')))
      .limit(1);
    if (existing) {
      throw new ConflictException('A pending submission already exists for this medication');
    }

    const [submission] = await this.db
      .insert(globalSubmissions)
      .values({ medicationId: id, submittedByUserId: userId })
      .returning();

    await this.db
      .update(medications)
      .set({ globalStatus: 'pending', updatedAt: new Date() })
      .where(eq(medications.id, id));

    return { ...med, globalStatus: 'pending' as const, submission };
  }

  async withdrawGlobal(userId: string, id: string) {
    await this.findOne(userId, id);

    await this.db
      .update(globalSubmissions)
      .set({ status: 'withdrawn', updatedAt: new Date() })
      .where(
        and(eq(globalSubmissions.medicationId, id), eq(globalSubmissions.status, 'pending')),
      );

    const [updated] = await this.db
      .update(medications)
      .set({ globalStatus: 'private', updatedAt: new Date() })
      .where(and(eq(medications.id, id), eq(medications.userId, userId)))
      .returning();
    return updated;
  }
}
