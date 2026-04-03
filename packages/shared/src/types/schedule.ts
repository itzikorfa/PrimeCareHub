export type SchedulePatternType = 'specific_times' | 'interval' | 'days_of_week';

export interface TimeSlot {
  time: string;    // "HH:MM"
  dosage: number;  // positive, supports decimals e.g. 0.5
}

export interface DailyDoseEntry {
  scheduledTime: string;     // "HH:MM" in user's local timezone
  medicationId: string;
  medicationName: string;
  iconSpec: unknown;          // IconSpec — typed as unknown to avoid circular import
  dosage: number;
  isPast: boolean;
}

export interface Schedule {
  id: string;
  medicationId: string;
  userId: string;
  patternType: SchedulePatternType;
  timeSlots: TimeSlot[] | null;    // replaces timesOfDay
  intervalHours: number | null;
  intervalDosage: number | null;   // dosage per occurrence for interval pattern
  daysOfWeek: number[] | null;     // 0=Sun … 6=Sat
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
