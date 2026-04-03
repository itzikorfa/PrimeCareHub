import type { IconSpec } from '../types/icon-spec';
import type { Medication } from '../types/medication';
import type { Schedule, TimeSlot } from '../types/schedule';

export function deriveIconSpec(medication: Pick<Medication, 'type' | 'shape' | 'color' | 'sizeLabel' | 'unitsPerDose'>): IconSpec {
  return {
    shape: medication.shape ?? 'round',
    color: medication.color,
    sizeLabel: medication.sizeLabel,
    units: medication.unitsPerDose,
    isInjection: medication.type === 'injection',
  };
}

function formatTime(t: string): string {
  const [hourStr, minuteStr] = t.split(':');
  const hour = parseInt(hourStr, 10);
  const minute = parseInt(minuteStr, 10);
  const period = hour < 12 ? 'AM' : 'PM';
  const h = hour % 12 === 0 ? 12 : hour % 12;
  return minute === 0 ? `${h} ${period}` : `${h}:${minuteStr} ${period}`;
}

function formatDosage(dosage: number): string {
  const rounded = Math.round(dosage * 100) / 100;
  return `${rounded} pill${rounded === 1 ? '' : 's'}`;
}

export function humanReadableSchedule(schedule: Pick<Schedule, 'patternType' | 'timeSlots' | 'intervalHours' | 'intervalDosage' | 'daysOfWeek'>): string {
  const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  switch (schedule.patternType) {
    case 'specific_times': {
      const slots: TimeSlot[] = schedule.timeSlots ?? [];
      if (slots.length === 0) return 'No times set';
      const parts = slots.map((s) => `${formatTime(s.time)} (${formatDosage(s.dosage)})`);
      return `Daily at ${parts.join(' and ')}`;
    }
    case 'interval': {
      const h = schedule.intervalHours ?? 0;
      const dosage = schedule.intervalDosage ?? 1;
      return `Every ${h} hour${h === 1 ? '' : 's'} (${formatDosage(dosage)})`;
    }
    case 'days_of_week': {
      const days = (schedule.daysOfWeek ?? []).map((d) => DAY_NAMES[d]).join(', ');
      const slots: TimeSlot[] = schedule.timeSlots ?? [];
      const parts = slots.map((s) => `${formatTime(s.time)} (${formatDosage(s.dosage)})`);
      return `${days} at ${parts.join(' and ')}`;
    }
    default:
      return 'Unknown schedule';
  }
}
