import { z } from 'zod';

const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;

export const TimeSlotSchema = z.object({
  time: z.string().regex(timeRegex, 'Time must be HH:MM'),
  dosage: z.number().positive('Dosage must be greater than 0').finite(),
});

export const CreateScheduleSchema = z
  .discriminatedUnion('patternType', [
    z.object({
      patternType: z.literal('specific_times'),
      timeSlots: z
        .array(TimeSlotSchema)
        .min(1, 'At least one time required'),
      timezone: z.string().optional().default('UTC'),
    }),
    z.object({
      patternType: z.literal('interval'),
      intervalHours: z.number().int().min(1).max(24),
      intervalDosage: z.number().positive('Dosage must be greater than 0').finite(),
      timezone: z.string().optional().default('UTC'),
    }),
    z.object({
      patternType: z.literal('days_of_week'),
      daysOfWeek: z.array(z.number().int().min(0).max(6)).min(1, 'At least one day required'),
      timeSlots: z
        .array(TimeSlotSchema)
        .min(1, 'At least one time required'),
      timezone: z.string().optional().default('UTC'),
    }),
  ]);

export const UpdateScheduleSchema = z.object({
  isActive: z.boolean().optional(),
  timeSlots: z.array(TimeSlotSchema).optional(),
  intervalHours: z.number().int().min(1).max(24).optional(),
  intervalDosage: z.number().positive().finite().optional(),
  daysOfWeek: z.array(z.number().int().min(0).max(6)).optional(),
  timezone: z.string().optional(),
});

export type TimeSlotDto = z.infer<typeof TimeSlotSchema>;
export type CreateScheduleDto = z.infer<typeof CreateScheduleSchema>;
export type UpdateScheduleDto = z.infer<typeof UpdateScheduleSchema>;
