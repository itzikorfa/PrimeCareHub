export type SchedulePatternType = 'specific_times' | 'interval' | 'days_of_week';
export interface TimeSlot {
    time: string;
    dosage: number;
}
export interface DailyDoseEntry {
    scheduledTime: string;
    medicationId: string;
    medicationName: string;
    iconSpec: unknown;
    dosage: number;
    isPast: boolean;
}
export interface Schedule {
    id: string;
    medicationId: string;
    userId: string;
    patternType: SchedulePatternType;
    timeSlots: TimeSlot[] | null;
    intervalHours: number | null;
    intervalDosage: number | null;
    daysOfWeek: number[] | null;
    timezone: string;
    isActive: boolean;
    humanReadable?: string;
    createdAt: string;
    updatedAt: string;
}
export interface SchedulePattern {
    patternType: SchedulePatternType;
    timeSlots?: TimeSlot[];
    intervalHours?: number;
    intervalDosage?: number;
    daysOfWeek?: number[];
}
//# sourceMappingURL=schedule.d.ts.map