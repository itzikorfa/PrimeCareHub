import { z } from 'zod';

const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;

export const CreateScheduleSchema = z
  .discriminatedUnion('patternType', [
    z.object({
      patternType: z.literal('specific_times'),
      timesOfDay: z
        .array(z.string().regex(timeRegex, 'Time must be HH:MM'))
        .min(1, 'At least one time required'),
      timezone: z.string().optional().default('UTC'),
    }),
    z.object({
      patternType: z.literal('interval'),
      intervalHours: z.number().int().min(1).max(24),
      timezone: z.string().optional().default('UTC'),
    }),
    z.object({
      patternType: z.literal('days_of_week'),
      daysOfWeek: z.array(z.number().int().min(0).max(6)).min(1, 'At least one day required'),
      timesOfDay: z
        .array(z.string().regex(timeRegex, 'Time must be HH:MM'))
        .min(1, 'At least one time required'),
      timezone: z.string().optional().default('UTC'),
    }),
  ]);

export const UpdateScheduleSchema = z.object({
  isActive: z.boolean().optional(),
  timesOfDay: z.array(z.string().regex(timeRegex)).optional(),
  intervalHours: z.number().int().min(1).max(24).optional(),
  daysOfWeek: z.array(z.number().int().min(0).max(6)).optional(),
  timezone: z.string().optional(),
});

export type CreateScheduleDto = z.infer<typeof CreateScheduleSchema>;
export type UpdateScheduleDto = z.infer<typeof UpdateScheduleSchema>;
