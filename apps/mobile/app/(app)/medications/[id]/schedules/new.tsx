import { ActivityIndicator, View, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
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
    return (
      <View style={s.center}>
        <ActivityIndicator size="large" color="#3b7cff" />
      </View>
    );
  }

  async function handleSubmit(dto: CreateScheduleDto) {
    await create(id, dto);
    router.back();
  }

  return (
    <>
      <Stack.Screen options={{ title: 'Add Schedule' }} />
      <ScheduleForm
        medicationIconSpec={med.iconSpec as any}
        medicationName={med.name}
        onSubmit={handleSubmit}
        submitLabel="Add Schedule"
        loading={saving}
      />
    </>
  );
}

const s = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#080d1a' },
});
