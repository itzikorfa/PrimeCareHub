import { useState, useCallback, useEffect } from 'react';
import { apiFetch } from '../services/api';
import type { Medication, CreateMedicationDto, UpdateMedicationDto } from '@primecarehuib/shared';

export function useMedicationList() {
  const [data, setData] = useState<Medication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await apiFetch<Medication[]>('/medications');
      setData(list);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);
  return { data, loading, error, refresh };
}

export function useMedication(id: string) {
  const [data, setData] = useState<Medication | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const med = await apiFetch<Medication>(`/medications/${id}`);
      setData(med);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { refresh(); }, [refresh]);
  return { data, loading, error, refresh };
}

export function useCreateMedication() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const create = async (dto: CreateMedicationDto): Promise<Medication> => {
    setLoading(true);
    setError(null);
    try {
      return await apiFetch<Medication>('/medications', {
        method: 'POST',
        body: JSON.stringify(dto),
      });
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Failed to create';
      setError(msg);
      throw e;
    } finally {
      setLoading(false);
    }
  };

  return { create, loading, error };
}

export function useUpdateMedication() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = async (id: string, dto: UpdateMedicationDto): Promise<Medication> => {
    setLoading(true);
    setError(null);
    try {
      return await apiFetch<Medication>(`/medications/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(dto),
      });
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Failed to update';
      setError(msg);
      throw e;
    } finally {
      setLoading(false);
    }
  };

  return { update, loading, error };
}

export function useDeleteMedication() {
  const [loading, setLoading] = useState(false);

  const remove = async (id: string) => {
    setLoading(true);
    try {
      await apiFetch(`/medications/${id}`, { method: 'DELETE' });
    } finally {
      setLoading(false);
    }
  };

  return { remove, loading };
}
