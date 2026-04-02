import type { IconSpec } from './icon-spec';
import type { MedicationConstraint, MedicationType, MedicationShape } from './medication';
export type SubmissionStatus = 'pending' | 'approved' | 'rejected' | 'withdrawn';
export interface GlobalMedication {
    id: string;
    sourceMedicationId: string | null;
    submittedByUserId: string | null;
    approvedByUserId: string | null;
    approvedAt: string | null;
    isActive: boolean;
    name: string;
    type: MedicationType;
    shape: MedicationShape | null;
    color: string;
    sizeLabel: string;
    unitsPerDose: number;
    constraints: MedicationConstraint[];
    noEatHoursAfter: number | null;
    notes: string | null;
    iconSpec: IconSpec;
    createdAt: string;
    updatedAt: string;
}
export interface GlobalSubmission {
    id: string;
    medicationId: string;
    submittedByUserId: string;
    status: SubmissionStatus;
    reviewedByUserId: string | null;
    reviewedAt: string | null;
    reviewNotes: string | null;
    createdAt: string;
    updatedAt: string;
}
//# sourceMappingURL=global-catalog.d.ts.map