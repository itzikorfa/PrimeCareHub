import { z } from 'zod';
export declare const CreateScheduleSchema: z.ZodDiscriminatedUnion<"patternType", [z.ZodObject<{
    patternType: z.ZodLiteral<"specific_times">;
    timesOfDay: z.ZodArray<z.ZodString, "many">;
    timezone: z.ZodDefault<z.ZodOptional<z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    timezone: string;
    patternType: "specific_times";
    timesOfDay: string[];
}, {
    patternType: "specific_times";
    timesOfDay: string[];
    timezone?: string | undefined;
}>, z.ZodObject<{
    patternType: z.ZodLiteral<"interval">;
    intervalHours: z.ZodNumber;
    timezone: z.ZodDefault<z.ZodOptional<z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    timezone: string;
    patternType: "interval";
    intervalHours: number;
}, {
    patternType: "interval";
    intervalHours: number;
    timezone?: string | undefined;
}>, z.ZodObject<{
    patternType: z.ZodLiteral<"days_of_week">;
    daysOfWeek: z.ZodArray<z.ZodNumber, "many">;
    timesOfDay: z.ZodArray<z.ZodString, "many">;
    timezone: z.ZodDefault<z.ZodOptional<z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    timezone: string;
    patternType: "days_of_week";
    timesOfDay: string[];
    daysOfWeek: number[];
}, {
    patternType: "days_of_week";
    timesOfDay: string[];
    daysOfWeek: number[];
    timezone?: string | undefined;
}>]>;
export declare const UpdateScheduleSchema: z.ZodObject<{
    isActive: z.ZodOptional<z.ZodBoolean>;
    timesOfDay: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    intervalHours: z.ZodOptional<z.ZodNumber>;
    daysOfWeek: z.ZodOptional<z.ZodArray<z.ZodNumber, "many">>;
    timezone: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    timezone?: string | undefined;
    isActive?: boolean | undefined;
    timesOfDay?: string[] | undefined;
    intervalHours?: number | undefined;
    daysOfWeek?: number[] | undefined;
}, {
    timezone?: string | undefined;
    isActive?: boolean | undefined;
    timesOfDay?: string[] | undefined;
    intervalHours?: number | undefined;
    daysOfWeek?: number[] | undefined;
}>;
export type CreateScheduleDto = z.infer<typeof CreateScheduleSchema>;
export type UpdateScheduleDto = z.infer<typeof UpdateScheduleSchema>;
//# sourceMappingURL=schedule.schema.d.ts.map