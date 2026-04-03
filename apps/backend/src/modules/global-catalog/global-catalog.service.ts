import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import { eq, and, ilike } from 'drizzle-orm';
import { DRIZZLE, DrizzleDb } from '../../db/drizzle.module';
import { globalSubmissions, globalMedications, medications } from '../../db/schema';

@Injectable()
export class GlobalCatalogService {
  constructor(@Inject(DRIZZLE) private readonly db: DrizzleDb) {}

  async getPendingSubmissions(limit = 20, offset = 0) {
    return this.db
      .select({
        submission: globalSubmissions,
        medication: medications,
      })
      .from(globalSubmissions)
      .innerJoin(medications, eq(globalSubmissions.medicationId, medications.id))
      .where(eq(globalSubmissions.status, 'pending'))
      .limit(limit)
      .offset(offset)
      .orderBy(globalSubmissions.createdAt);
  }

  async approveSubmission(submissionId: string, adminUserId: string) {
    const [submission] = await this.db
      .select()
      .from(globalSubmissions)
      .where(and(eq(globalSubmissions.id, submissionId), eq(globalSubmissions.status, 'pending')))
      .limit(1);
    if (!submission) throw new NotFoundException('Pending submission not found');

    const [med] = await this.db
      .select()
      .from(medications)
      .where(eq(medications.id, submission.medicationId))
      .limit(1);
    if (!med) throw new NotFoundException('Medication not found');

    const [globalMed] = await this.db
      .insert(globalMedications)
      .values({
        sourceMedicationId: med.id,
        submittedByUserId: submission.submittedByUserId,
        approvedByUserId: adminUserId,
        approvedAt: new Date(),
        name: med.name,
        type: med.type,
        shape: med.shape ?? undefined,
        color: med.color,
        sizeLabel: med.sizeLabel,
        unitsPerDose: med.unitsPerDose,
        constraints: med.constraints,
        noEatHoursAfter: med.noEatHoursAfter ?? undefined,
        notes: med.notes ?? undefined,
        iconSpec: med.iconSpec,
      })
      .returning();

    await this.db
      .update(globalSubmissions)
      .set({ status: 'approved', reviewedByUserId: adminUserId, reviewedAt: new Date(), updatedAt: new Date() })
      .where(eq(globalSubmissions.id, submissionId));

    await this.db
      .update(medications)
      .set({ globalStatus: 'approved', updatedAt: new Date() })
      .where(eq(medications.id, med.id));

    console.log(`[EMAIL] Medication "${med.name}" approved by admin. Notifying submitter.`);
    return globalMed;
  }

  async rejectSubmission(submissionId: string, reason: string | undefined, adminUserId: string) {
    const [submission] = await this.db
      .select()
      .from(globalSubmissions)
      .where(and(eq(globalSubmissions.id, submissionId), eq(globalSubmissions.status, 'pending')))
      .limit(1);
    if (!submission) throw new NotFoundException('Pending submission not found');

    const [med] = await this.db
      .select()
      .from(medications)
      .where(eq(medications.id, submission.medicationId))
      .limit(1);

    await this.db
      .update(globalSubmissions)
      .set({
        status: 'rejected',
        reviewedByUserId: adminUserId,
        reviewedAt: new Date(),
        reviewNotes: reason ?? null,
        updatedAt: new Date(),
      })
      .where(eq(globalSubmissions.id, submissionId));

    await this.db
      .update(medications)
      .set({ globalStatus: 'private', updatedAt: new Date() })
      .where(eq(medications.id, submission.medicationId));

    if (med) {
      console.log(`[EMAIL] Medication "${med.name}" rejected. Reason: ${reason ?? 'none'}. Notifying submitter.`);
    }
    return { message: 'Submission rejected' };
  }

  async searchGlobalMedications(q: string, limit = 20, offset = 0) {
    return this.db
      .select()
      .from(globalMedications)
      .where(and(eq(globalMedications.isActive, true), ilike(globalMedications.name, `%${q}%`)))
      .limit(limit)
      .offset(offset)
      .orderBy(globalMedications.name);
  }

  async importGlobalMedication(globalMedId: string, userId: string) {
    const [globalMed] = await this.db
      .select()
      .from(globalMedications)
      .where(and(eq(globalMedications.id, globalMedId), eq(globalMedications.isActive, true)))
      .limit(1);
    if (!globalMed) throw new NotFoundException('Global medication not found');

    const [imported] = await this.db
      .insert(medications)
      .values({
        userId,
        name: globalMed.name,
        type: globalMed.type,
        shape: globalMed.shape ?? undefined,
        color: globalMed.color,
        sizeLabel: globalMed.sizeLabel,
        unitsPerDose: globalMed.unitsPerDose,
        constraints: globalMed.constraints,
        noEatHoursAfter: globalMed.noEatHoursAfter ?? undefined,
        notes: globalMed.notes ?? undefined,
        iconSpec: globalMed.iconSpec,
        globalStatus: 'private',
      })
      .returning();
    return imported;
  }

  async removeFromGlobalCatalog(globalMedId: string) {
    const [updated] = await this.db
      .update(globalMedications)
      .set({ isActive: false, updatedAt: new Date() })
      .where(eq(globalMedications.id, globalMedId))
      .returning();
    if (!updated) throw new NotFoundException('Global medication not found');
    return { message: 'Removed from global catalog' };
  }
}
