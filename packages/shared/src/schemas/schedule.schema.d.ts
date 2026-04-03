import { z } from 'zod';
export declare const TimeSlotSchema: z.ZodObject<{
    time: z.ZodString;
    dosage: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    time: string;
    dosage: number;
}, {
    time: string;
    dosage: number;
}>;
export declare const CreateScheduleSchema: z.ZodDiscriminatedUnion<"patternType", [z.ZodObject<{
    patternType: z.ZodLiteral<"specific_times">;
    timeSlots: z.ZodArray<z.ZodObject<{
        time: z.ZodString;
        dosage: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        time: string;
        dosage: number;
    }, {
        time: string;
        dosage: number;
    }>, "many">;
    timezone: z.ZodDefault<z.ZodOptional<z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    patternType: "specific_times";
    timeSlots: {
        time: string;
        dosage: number;
    }[];
    timezone: string;
}, {
    patternType: "specific_times";
    timeSlots: {
        time: string;
        dosage: number;
    }[];
    timezone?: string | undefined;
}>, z.ZodObject<{
    patternType: z.ZodLiteral<"interval">;
    intervalHours: z.ZodNumber;
    intervalDosage: z.ZodNumber;
    timezone: z.ZodDefault<z.ZodOptional<z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    patternType: "interval";
    timezone: string;
    intervalHours: number;
    intervalDosage: number;
}, {
    patternType: "interval";
    intervalHours: number;
    intervalDosage: number;
    timezone?: string | undefined;
}>, z.ZodObject<{
    patternType: z.ZodLiteral<"days_of_week">;
    daysOfWeek: z.ZodArray<z.ZodNumber, "many">;
    timeSlots: z.ZodArray<z.ZodObject<{
        time: z.ZodString;
        dosage: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        time: string;
        dosage: number;
    }, {
        time: string;
        dosage: number;
    }>, "many">;
    timezone: z.ZodDefault<z.ZodOptional<z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    patternType: "days_of_week";
    timeSlots: {
        time: string;
        dosage: number;
    }[];
    timezone: string;
    daysOfWeek: number[];
}, {
    patternType: "days_of_week";
    timeSlots: {
        time: string;
        dosage: number;
    }[];
    daysOfWeek: number[];
    timezone?: string | undefined;
}>]>;
export declare const UpdateScheduleSchema: z.ZodObject<{
    isActive: z.ZodOptional<z.ZodBoolean>;
    timeSlots: z.ZodOptional<z.ZodArray<z.ZodObject<{
        time: z.ZodString;
        dosage: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        time: string;
        dosage: number;
    }, {
        time: string;
        dosage: number;
    }>, "many">>;
    intervalHours: z.ZodOptional<z.ZodNumber>;
    intervalDosage: z.ZodOptional<z.ZodNumber>;
    daysOfWeek: z.ZodOptional<z.ZodArray<z.ZodNumber, "many">>;
    timezone: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    timeSlots?: {
        time: string;
        dosage: number;
    }[] | undefined;
    timezone?: string | undefined;
    intervalHours?: number | undefined;
    intervalDosage?: number | undefined;
    daysOfWeek?: number[] | undefined;
    isActive?: boolean | undefined;
}, {
    timeSlots?: {
        time: string;
        dosage: number;
    }[] | undefined;
    timezone?: string | undefined;
    intervalHours?: number | undefined;
    intervalDosage?: number | undefined;
    daysOfWeek?: number[] | undefined;
    isActive?: boolean | undefined;
}>;
export type TimeSlotDto = z.infer<typeof TimeSlotSchema>;
export type CreateScheduleDto = z.infer<typeof CreateScheduleSchema>;
export type UpdateScheduleDto = z.infer<typeof UpdateScheduleSchema>;
//# sourceMappingURL=schedule.schema.d.ts.map