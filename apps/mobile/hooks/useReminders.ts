import { useState, useCallback, useEffect } from 'react';
import { apiFetch } from '../services/api';
import type { IconSpec } from '@primecarehuib/shared';

export interface Reminder {
  id: string;
  scheduleId: string;
  userId: string;
  scheduledAt: string;
  status: string;
  iconSpecSnapshot: IconSpec;
  medicationName: string;
  dosageSummary: string;
  createdAt: string;
}

export function useReminders() {
  const [data, setData] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const now = new Date();
      const to = new Date(now.getTime() + 48 * 3600_000);
      const rows = await apiFetch<Reminder[]>(
        `/reminders?from=${now.toISOString()}&to=${to.toISOString()}`,
      );
      setData(rows);
    } catch (e: any) {
      setError(e.message ?? 'Failed to load');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  return { data, loading, error, refresh: load };
}
