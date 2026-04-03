import { ActivityIndicator, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMedication } from '../../../../../../hooks/useMedications';
import { useSchedules, useUpdateSchedule } from '../../../../../../hooks/useSchedules';
import { ScheduleForm } from '../../../../../../components/ScheduleForm/ScheduleForm';
import type { CreateScheduleDto } from '@primecarehuib/shared';

export default function EditScheduleScreen() {
  const { id, sid } = useLocalSearchParams<{ id: string; sid: string }>();
  const router = useRouter();
  const { data: med, loading: medLoading } = useMedication(id);
  const { data: schedules, loading: schedLoading } = useSchedules(id);
  const { update, loading: saving } = useUpdateSchedule();

  const schedule = schedules.find((s) => s.id === sid);

  if (medLoading || schedLoading || !med || !schedule) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#080d1a' }}>
        <ActivityIndicator size="large" color="#3b7cff" />
      </View>
    );
  }

  async function handleSubmit(dto: CreateScheduleDto) {
    await update(id, sid, dto);
    router.back();
  }

  return (
    <ScheduleForm
      medicationIconSpec={med.iconSpec as any}
      medicationName={med.name}
      initial={{
        patternType: schedule.patternType as CreateScheduleDto['patternType'],
        timesOfDay: schedule.timesOfDay ?? undefined,
        intervalHours: schedule.intervalHours ?? undefined,
        daysOfWeek: schedule.daysOfWeek ?? undefined,
      }}
      onSubmit={handleSubmit}
      submitLabel="Save Changes"
      loading={saving}
    />
  );
}
