import { ActivityIndicator, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMedication } from '../../../../../hooks/useMedications';
import { useCreateSchedule } from '../../../../../hooks/useSchedules';
import { ScheduleForm } from '../../../../../components/ScheduleForm/ScheduleForm';
import type { CreateScheduleDto } from '@primecarehuib/shared';

export default function NewScheduleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { data: med, loading } = useMedication(id);
  const { create, loading: saving } = useCreateSchedule();

  if (loading || !med) {
    return <View className="flex-1 items-center justify-center bg-white"><ActivityIndicator size="large" color="#2563eb" /></View>;
  }

  async function handleSubmit(dto: CreateScheduleDto) {
    await create(id, dto);
    router.back();
  }

  return (
    <ScheduleForm
      medicationIconSpec={med.iconSpec as any}
      medicationName={med.name}
      onSubmit={handleSubmit}
      submitLabel="Add Schedule"
      loading={saving}
    />
  );
}
