export type SchedulePatternType = 'specific_times' | 'interval' | 'days_of_week';

export interface Schedule {
  id: string;
  medicationId: string;
  userId: string;
  patternType: SchedulePatternType;
  timesOfDay: string[] | null;   // e.g. ["08:00", "20:00"]
  intervalHours: number | null;
  daysOfWeek: number[] | null;   // 0=Sun … 6=Sat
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
