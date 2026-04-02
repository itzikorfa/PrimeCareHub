import { z } from 'zod';

const MedicationTypeSchema = z.enum(['pill', 'injection', 'liquid', 'other']);
const MedicationShapeSchema = z.enum(['round', 'oval', 'capsule', 'tablet', 'other']);
const MedicationConstraintSchema = z.enum([
  'with_food',
  'after_food',
  'empty_stomach',
  'before_sleep',
  'no_eat_after',
]);

export const CreateMedicationSchema = z.object({
  name: z.string().min(1).max(255),
  type: MedicationTypeSchema,
  shape: MedicationShapeSchema.nullable().optional(),
  color: z.string().min(1).max(50),
  sizeLabel: z.string().min(1).max(50),
  unitsPerDose: z.number().int().min(1).max(99).default(1),
  constraints: z.array(MedicationConstraintSchema).default([]),
  noEatHoursAfter: z.number().int().min(1).max(72).nullable().optional(),
  notes: z.string().max(1000).nullable().optional(),
  shareWithCommunity: z.boolean().optional().default(false),
});

export const UpdateMedicationSchema = CreateMedicationSchema.partial();

export type CreateMedicationDto = z.infer<typeof CreateMedicationSchema>;
export type UpdateMedicationDto = z.infer<typeof UpdateMedicationSchema>;
