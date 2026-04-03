import type { IconSpec } from '../types/icon-spec';
import type { Medication } from '../types/medication';
import type { Schedule } from '../types/schedule';
export declare function deriveIconSpec(medication: Pick<Medication, 'type' | 'shape' | 'color' | 'sizeLabel' | 'unitsPerDose'>): IconSpec;
export declare function humanReadableSchedule(schedule: Pick<Schedule, 'patternType' | 'timeSlots' | 'intervalHours' | 'intervalDosage' | 'daysOfWeek'>): string;
//# sourceMappingURL=icon-spec.d.ts.map