"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateScheduleSchema = exports.CreateScheduleSchema = exports.TimeSlotSchema = void 0;
const zod_1 = require("zod");
const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;
exports.TimeSlotSchema = zod_1.z.object({
    time: zod_1.z.string().regex(timeRegex, 'Time must be HH:MM'),
    dosage: zod_1.z.number().positive('Dosage must be greater than 0').finite(),
});
exports.CreateScheduleSchema = zod_1.z
    .discriminatedUnion('patternType', [
    zod_1.z.object({
        patternType: zod_1.z.literal('specific_times'),
        timeSlots: zod_1.z
            .array(exports.TimeSlotSchema)
            .min(1, 'At least one time required'),
        timezone: zod_1.z.string().optional().default('UTC'),
    }),
    zod_1.z.object({
        patternType: zod_1.z.literal('interval'),
        intervalHours: zod_1.z.number().int().min(1).max(24),
        intervalDosage: zod_1.z.number().positive('Dosage must be greater than 0').finite(),
        timezone: zod_1.z.string().optional().default('UTC'),
    }),
    zod_1.z.object({
        patternType: zod_1.z.literal('days_of_week'),
        daysOfWeek: zod_1.z.array(zod_1.z.number().int().min(0).max(6)).min(1, 'At least one day required'),
        timeSlots: zod_1.z
            .array(exports.TimeSlotSchema)
            .min(1, 'At least one time required'),
        timezone: zod_1.z.string().optional().default('UTC'),
    }),
]);
exports.UpdateScheduleSchema = zod_1.z.object({
    isActive: zod_1.z.boolean().optional(),
    timeSlots: zod_1.z.array(exports.TimeSlotSchema).optional(),
    intervalHours: zod_1.z.number().int().min(1).max(24).optional(),
    intervalDosage: zod_1.z.number().positive().finite().optional(),
    daysOfWeek: zod_1.z.array(zod_1.z.number().int().min(0).max(6)).optional(),
    timezone: zod_1.z.string().optional(),
});
//# sourceMappingURL=schedule.schema.js.map