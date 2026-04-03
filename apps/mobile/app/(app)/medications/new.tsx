import { useRouter } from 'expo-router';
import { MedicationForm } from '../../../components/MedicationForm/MedicationForm';
import { useCreateMedication } from '../../../hooks/useMedications';
import type { CreateMedicationDto } from '@primecarehuib/shared';

export default function NewMedicationScreen() {
  const router = useRouter();
  const { create, loading } = useCreateMedication();

  async function handleSubmit(dto: CreateMedicationDto) {
    const med = await create(dto);
    router.replace(`/(app)/medications/${med.id}`);
  }

  return <MedicationForm onSubmit={handleSubmit} submitLabel="Add Medication" loading={loading} />;
}
