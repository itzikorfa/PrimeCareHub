/**
 * Timezone-aware schedule occurrence computation.
 * Returns UTC Date objects for all occurrences within [fromUtc, toUtc).
 */

type PatternType = 'specific_times' | 'interval' | 'days_of_week';

interface ScheduleLike {
  patternType: PatternType;
  timesOfDay: unknown; // string[] | null
  intervalHours: number | null;
  daysOfWeek: unknown; // number[] | null
  timezone: string;
}

function parseTime(hhmm: string): { h: number; m: number } {
  const [h, m] = hhmm.split(':').map(Number);
  return { h, m };
}

/**
 * Convert a UTC instant to wall-clock time in a given IANA timezone,
 * returning year/month/day/hour/minute as numbers.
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
 * Convert a local datetime (year, month 0-indexed, day, hour, minute)
 * in tz back to a UTC Date by binary search.
 */
function localToUtc(year: number, month: number, day: number, h: number, m: number, tz: string): Date {
  // Approximate UTC then correct via Intl offset
  const approxUtc = new Date(Date.UTC(year, month, day, h, m));
  const local = toLocalParts(approxUtc, tz);
  const diffMs =
    (h - local.hour) * 3600_000 +
    (m - local.minute) * 60_000 +
    (day - local.day) * 86_400_000;
  return new Date(approxUtc.getTime() + diffMs);
}

export function getNextOccurrences(schedule: ScheduleLike, fromUtc: Date, toUtc: Date): Date[] {
  const tz = schedule.timezone || 'UTC';
  const occurrences: Date[] = [];

  if (schedule.patternType === 'specific_times') {
    const times = (schedule.timesOfDay as string[] | null) ?? [];
    // Check today and tomorrow in the local timezone to capture window edges
    const localFrom = toLocalParts(fromUtc, tz);
    for (let dayOffset = -1; dayOffset <= 2; dayOffset++) {
      for (const t of times) {
        const { h, m } = parseTime(t);
        const d = new Date(
          Date.UTC(localFrom.year, localFrom.month, localFrom.day + dayOffset),
        );
        const occurrence = localToUtc(
          d.getUTCFullYear(),
          d.getUTCMonth(),
          d.getUTCDate(),
          h,
          m,
          tz,
        );
        if (occurrence >= fromUtc && occurrence < toUtc) {
          occurrences.push(occurrence);
        }
      }
    }
  } else if (schedule.patternType === 'interval') {
    const intervalMs = (schedule.intervalHours ?? 1) * 3600_000;
    // Start from the next interval boundary after fromUtc
    const start = new Date(
      Math.ceil(fromUtc.getTime() / intervalMs) * intervalMs,
    );
    let cur = start;
    while (cur < toUtc) {
      occurrences.push(new Date(cur));
      cur = new Date(cur.getTime() + intervalMs);
    }
  } else if (schedule.patternType === 'days_of_week') {
    const days = (schedule.daysOfWeek as number[] | null) ?? [];
    const times = (schedule.timesOfDay as string[] | null) ?? [];
    const localFrom = toLocalParts(fromUtc, tz);
    for (let dayOffset = -1; dayOffset <= 8; dayOffset++) {
      const d = new Date(
        Date.UTC(localFrom.year, localFrom.month, localFrom.day + dayOffset),
      );
      // Determine day-of-week in the target timezone
      const localDay = toLocalParts(d, tz);
      const dow = new Date(Date.UTC(localDay.year, localDay.month, localDay.day)).getUTCDay();
      if (!days.includes(dow)) continue;
      for (const t of times) {
        const { h, m } = parseTime(t);
        const occurrence = localToUtc(localDay.year, localDay.month, localDay.day, h, m, tz);
        if (occurrence >= fromUtc && occurrence < toUtc) {
          occurrences.push(occurrence);
        }
      }
    }
  }

  return occurrences.sort((a, b) => a.getTime() - b.getTime());
}
