"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateMedicationSchema = exports.CreateMedicationSchema = void 0;
const zod_1 = require("zod");
const MedicationTypeSchema = zod_1.z.enum(['pill', 'injection', 'liquid', 'other']);
const MedicationShapeSchema = zod_1.z.enum(['round', 'oval', 'capsule', 'tablet', 'other']);
const MedicationConstraintSchema = zod_1.z.enum([
    'with_food',
    'after_food',
    'empty_stomach',
    'before_sleep',
    'no_eat_after',
]);
exports.CreateMedicationSchema = zod_1.z.object({
    name: zod_1.z.string().min(1).max(255),
    type: MedicationTypeSchema,
    shape: MedicationShapeSchema.nullable().optional(),
    color: zod_1.z.string().min(1).max(50),
    sizeLabel: zod_1.z.string().min(1).max(50),
    unitsPerDose: zod_1.z.number().int().min(1).max(99).default(1),
    constraints: zod_1.z.array(MedicationConstraintSchema).default([]),
    noEatHoursAfter: zod_1.z.number().int().min(1).max(72).nullable().optional(),
    notes: zod_1.z.string().max(1000).nullable().optional(),
    shareWithCommunity: zod_1.z.boolean().optional().default(false),
});
exports.UpdateMedicationSchema = exports.CreateMedicationSchema.partial();
//# sourceMappingURL=medication.schema.js.map