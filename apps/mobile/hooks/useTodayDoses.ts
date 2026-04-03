import { useState, useCallback, useEffect } from 'react';
import { apiFetch } from '../services/api';
import type { DailyDoseEntry } from '@primecarehuib/shared';

export function useTodayDoses() {
  const [data, setData] = useState<DailyDoseEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const rows = await apiFetch<DailyDoseEntry[]>('/schedules/today');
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
