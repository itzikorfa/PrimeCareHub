import { useState, useCallback, useEffect } from 'react';
import { apiFetch } from '../services/api';
import type { CreateScheduleDto, TimeSlot } from '@primecarehuib/shared';

interface Schedule {
  id: string;
  medicationId: string;
  patternType: string;
  timeSlots: TimeSlot[] | null;
  intervalHours: number | null;
  intervalDosage: number | null;
  daysOfWeek: number[] | null;
  timezone: string;
  isActive: boolean;
  humanReadable: string;
  createdAt: string;
}

export function useSchedules(medicationId: string) {
  const [data, setData] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const rows = await apiFetch<Schedule[]>(`/medications/${medicationId}/schedules`);
      setData(rows);
    } catch (e: any) {
      setError(e.message ?? 'Failed to load');
    } finally {
      setLoading(false);
    }
  }, [medicationId]);

  useEffect(() => { load(); }, [load]);

  return { data, loading, error, refresh: load };
}

export function useCreateSchedule() {
  const [loading, setLoading] = useState(false);
  const create = useCallback(async (medicationId: string, dto: CreateScheduleDto) => {
    setLoading(true);
    try {
      return await apiFetch<Schedule>(`/medications/${medicationId}/schedules`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dto),
      });
    } finally {
      setLoading(false);
    }
  }, []);
  return { create, loading };
}

export function useUpdateSchedule() {
  const [loading, setLoading] = useState(false);
  const update = useCallback(async (medicationId: string, scheduleId: string, dto: Partial<CreateScheduleDto>) => {
    setLoading(true);
    try {
      return await apiFetch<Schedule>(`/medications/${medicationId}/schedules/${scheduleId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dto),
      });
    } finally {
      setLoading(false);
    }
  }, []);
  return { update, loading };
}

export function useDeleteSchedule() {
  const [loading, setLoading] = useState(false);
  const remove = useCallback(async (medicationId: string, scheduleId: string) => {
    setLoading(true);
    try {
      await apiFetch(`/medications/${medicationId}/schedules/${scheduleId}`, { method: 'DELETE' });
    } finally {
      setLoading(false);
    }
  }, []);
  return { remove, loading };
}
