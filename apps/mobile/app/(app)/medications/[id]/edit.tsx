import { ActivityIndicator, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMedication, useUpdateMedication } from '../../../../hooks/useMedications';
import { MedicationForm } from '../../../../components/MedicationForm/MedicationForm';
import type { CreateMedicationDto } from '@primecarehuib/shared';

export default function EditMedicationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { data: med, loading } = useMedication(id);
  const { update, loading: saving } = useUpdateMedication();

  if (loading || !med) {
    return <View className="flex-1 items-center justify-center bg-white"><ActivityIndicator size="large" color="#2563eb" /></View>;
  }

  async function handleSubmit(dto: CreateMedicationDto) {
    await update(id, dto);
    router.back();
  }

  return (
    <MedicationForm
      initial={{
        name: med.name,
        type: med.type,
        shape: med.shape,
        color: med.color,
        sizeLabel: med.sizeLabel,
        unitsPerDose: med.unitsPerDose,
        constraints: med.constraints as any,
        noEatHoursAfter: med.noEatHoursAfter,
        notes: med.notes ?? '',
      }}
      onSubmit={handleSubmit}
      submitLabel="Save Changes"
      loading={saving}
    />
  );
}
