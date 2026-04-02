import type { IconSpec } from './icon-spec';
export type MedicationType = 'pill' | 'injection' | 'liquid' | 'other';
export type MedicationShape = 'round' | 'oval' | 'capsule' | 'tablet' | 'other';
export type GlobalStatus = 'private' | 'pending' | 'approved';
export type MedicationConstraint = 'with_food' | 'after_food' | 'empty_stomach' | 'before_sleep' | 'no_eat_after';
export interface Medication {
    id: string;
    userId: string;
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
    globalStatus: GlobalStatus;
    createdAt: string;
    updatedAt: string;
}
//# sourceMappingURL=medication.d.ts.map