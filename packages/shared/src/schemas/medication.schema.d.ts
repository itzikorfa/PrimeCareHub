import { z } from 'zod';
export declare const CreateMedicationSchema: z.ZodObject<{
    name: z.ZodString;
    type: z.ZodEnum<["pill", "injection", "liquid", "other"]>;
    shape: z.ZodOptional<z.ZodNullable<z.ZodEnum<["round", "oval", "capsule", "tablet", "other"]>>>;
    color: z.ZodString;
    sizeLabel: z.ZodString;
    unitsPerDose: z.ZodDefault<z.ZodNumber>;
    constraints: z.ZodDefault<z.ZodArray<z.ZodEnum<["with_food", "after_food", "empty_stomach", "before_sleep", "no_eat_after"]>, "many">>;
    noEatHoursAfter: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
    notes: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    shareWithCommunity: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
}, "strip", z.ZodTypeAny, {
    name: string;
    type: "pill" | "injection" | "liquid" | "other";
    color: string;
    sizeLabel: string;
    unitsPerDose: number;
    constraints: ("with_food" | "after_food" | "empty_stomach" | "before_sleep" | "no_eat_after")[];
    shareWithCommunity: boolean;
    shape?: "other" | "round" | "oval" | "capsule" | "tablet" | null | undefined;
    noEatHoursAfter?: number | null | undefined;
    notes?: string | null | undefined;
}, {
    name: string;
    type: "pill" | "injection" | "liquid" | "other";
    color: string;
    sizeLabel: string;
    shape?: "other" | "round" | "oval" | "capsule" | "tablet" | null | undefined;
    unitsPerDose?: number | undefined;
    constraints?: ("with_food" | "after_food" | "empty_stomach" | "before_sleep" | "no_eat_after")[] | undefined;
    noEatHoursAfter?: number | null | undefined;
    notes?: string | null | undefined;
    shareWithCommunity?: boolean | undefined;
}>;
export declare const UpdateMedicationSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    type: z.ZodOptional<z.ZodEnum<["pill", "injection", "liquid", "other"]>>;
    shape: z.ZodOptional<z.ZodOptional<z.ZodNullable<z.ZodEnum<["round", "oval", "capsule", "tablet", "other"]>>>>;
    color: z.ZodOptional<z.ZodString>;
    sizeLabel: z.ZodOptional<z.ZodString>;
    unitsPerDose: z.ZodOptional<z.ZodDefault<z.ZodNumber>>;
    constraints: z.ZodOptional<z.ZodDefault<z.ZodArray<z.ZodEnum<["with_food", "after_food", "empty_stomach", "before_sleep", "no_eat_after"]>, "many">>>;
    noEatHoursAfter: z.ZodOptional<z.ZodOptional<z.ZodNullable<z.ZodNumber>>>;
    notes: z.ZodOptional<z.ZodOptional<z.ZodNullable<z.ZodString>>>;
    shareWithCommunity: z.ZodOptional<z.ZodDefault<z.ZodOptional<z.ZodBoolean>>>;
}, "strip", z.ZodTypeAny, {
    name?: string | undefined;
    type?: "pill" | "injection" | "liquid" | "other" | undefined;
    shape?: "other" | "round" | "oval" | "capsule" | "tablet" | null | undefined;
    color?: string | undefined;
    sizeLabel?: string | undefined;
    unitsPerDose?: number | undefined;
    constraints?: ("with_food" | "after_food" | "empty_stomach" | "before_sleep" | "no_eat_after")[] | undefined;
    noEatHoursAfter?: number | null | undefined;
    notes?: string | null | undefined;
    shareWithCommunity?: boolean | undefined;
}, {
    name?: string | undefined;
    type?: "pill" | "injection" | "liquid" | "other" | undefined;
    shape?: "other" | "round" | "oval" | "capsule" | "tablet" | null | undefined;
    color?: string | undefined;
    sizeLabel?: string | undefined;
    unitsPerDose?: number | undefined;
    constraints?: ("with_food" | "after_food" | "empty_stomach" | "before_sleep" | "no_eat_after")[] | undefined;
    noEatHoursAfter?: number | null | undefined;
    notes?: string | null | undefined;
    shareWithCommunity?: boolean | undefined;
}>;
export type CreateMedicationDto = z.infer<typeof CreateMedicationSchema>;
export type UpdateMedicationDto = z.infer<typeof UpdateMedicationSchema>;
//# sourceMappingURL=medication.schema.d.ts.map