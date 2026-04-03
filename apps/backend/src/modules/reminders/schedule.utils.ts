/**
 * Timezone-aware schedule occurrence computation.
 * Returns occurrences with their UTC Date and dosage within [fromUtc, toUtc).
 */

type PatternType = 'specific_times' | 'interval' | 'days_of_week';

interface TimeSlot {
  time: string;
  dosage: number;
}

interface ScheduleLike {
  patternType: PatternType;
  timeSlots: unknown; // TimeSlot[] | null
  intervalHours: number | null;
  intervalDosage: number | null;
  daysOfWeek: unknown; // number[] | null
  timezone: string;
}

export interface Occurrence {
  at: Date;
  dosage: number;
}

function parseTime(hhmm: string): { h: number; m: number } {
  const [h, m] = hhmm.split(':').map(Number);
  return { h, m };
}

/**
 * Convert a UTC instant to wall-clock time in a given IANA timezone.
 */
function toLocalParts(utc: Date, tz: string) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(utc);

  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  return {
    year: get('year'),
    month: get('month') - 1, // 0-indexed for Date constructor
    day: get('day'),
    hour: get('hour'),
    minute: get('minute'),
  };
}

/**
 * Convert a local datetime in tz back to a UTC Date.
 */
function localToUtc(year: number, month: number, day: number, h: number, m: number, tz: string): Date {
  const approxUtc = new Date(Date.UTC(year, month, day, h, m));
  const local = toLocalParts(approxUtc, tz);
  const diffMs =
    (h - local.hour) * 3600_000 +
    (m - local.minute) * 60_000 +
    (day - local.day) * 86_400_000;
  return new Date(approxUtc.getTime() + diffMs);
}

export function getNextOccurrences(schedule: ScheduleLike, fromUtc: Date, toUtc: Date): Occurrence[] {
  const tz = schedule.timezone || 'UTC';
  const occurrences: Occurrence[] = [];

  if (schedule.patternType === 'specific_times') {
    const slots = (schedule.timeSlots as TimeSlot[] | null) ?? [];
    const localFrom = toLocalParts(fromUtc, tz);
    for (let dayOffset = -1; dayOffset <= 2; dayOffset++) {
      for (const slot of slots) {
        const { h, m } = parseTime(slot.time);
        const d = new Date(Date.UTC(localFrom.year, localFrom.month, localFrom.day + dayOffset));
        const occurrence = localToUtc(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), h, m, tz);
        if (occurrence >= fromUtc && occurrence < toUtc) {
          occurrences.push({ at: occurrence, dosage: slot.dosage });
        }
      }
    }
  } else if (schedule.patternType === 'interval') {
    const intervalMs = (schedule.intervalHours ?? 1) * 3600_000;
    const dosage = schedule.intervalDosage ?? 1;
    const start = new Date(Math.ceil(fromUtc.getTime() / intervalMs) * intervalMs);
    let cur = start;
    while (cur < toUtc) {
      occurrences.push({ at: new Date(cur), dosage });
      cur = new Date(cur.getTime() + intervalMs);
    }
  } else if (schedule.patternType === 'days_of_week') {
    const days = (schedule.daysOfWeek as number[] | null) ?? [];
    const slots = (schedule.timeSlots as TimeSlot[] | null) ?? [];
    const localFrom = toLocalParts(fromUtc, tz);
    for (let dayOffset = -1; dayOffset <= 8; dayOffset++) {
      const d = new Date(Date.UTC(localFrom.year, localFrom.month, localFrom.day + dayOffset));
      const localDay = toLocalParts(d, tz);
      const dow = new Date(Date.UTC(localDay.year, localDay.month, localDay.day)).getUTCDay();
      if (!days.includes(dow)) continue;
      for (const slot of slots) {
        const { h, m } = parseTime(slot.time);
        const occurrence = localToUtc(localDay.year, localDay.month, localDay.day, h, m, tz);
        if (occurrence >= fromUtc && occurrence < toUtc) {
          occurrences.push({ at: occurrence, dosage: slot.dosage });
        }
      }
    }
  }

  return occurrences.sort((a, b) => a.at.getTime() - b.at.getTime());
}
