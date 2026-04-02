export type SchedulePatternType = 'specific_times' | 'interval' | 'days_of_week';
export interface Schedule {
    id: string;
    medicationId: string;
    userId: string;
    patternType: SchedulePatternType;
    timesOfDay: string[] | null;
    intervalHours: number | null;
    daysOfWeek: number[] | null;
    timezone: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}
export interface SchedulePattern {
    patternType: SchedulePatternType;
    timesOfDay?: string[];
    intervalHours?: number;
    daysOfWeek?: number[];
}
//# sourceMappingURL=schedule.d.ts.map