import { View, TouchableOpacity, Text } from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { MedicationForm } from '../../../components/MedicationForm/MedicationForm';
import { GlobalCatalogSearch } from '../../../components/GlobalCatalogSearch/GlobalCatalogSearch';
import { useCreateMedication } from '../../../hooks/useMedications';
import type { CreateMedicationDto } from '@primecarehuib/shared';

interface ImportedMed {
  name: string;
  type: string;
  shape?: string;
  color: string;
  sizeLabel: string;
  unitsPerDose: number;
  constraints: string[];
  noEatHoursAfter?: number;
  notes?: string;
}

export default function NewMedicationScreen() {
  const router = useRouter();
  const { create, loading } = useCreateMedication();
  const [showCatalog, setShowCatalog] = useState(false);
  const [prefill, setPrefill] = useState<Partial<CreateMedicationDto> | undefined>(undefined);

  async function handleSubmit(dto: CreateMedicationDto) {
    const med = await create(dto);
    router.replace(`/(app)/medications/${med.id}`);
  }

  function handleImport(med: ImportedMed) {
    setPrefill({
      name: med.name,
      type: med.type as CreateMedicationDto['type'],
      shape: med.shape as CreateMedicationDto['shape'],
      color: med.color,
      sizeLabel: med.sizeLabel,
      unitsPerDose: med.unitsPerDose,
      constraints: med.constraints as CreateMedicationDto['constraints'],
      noEatHoursAfter: med.noEatHoursAfter,
      notes: med.notes ?? '',
    });
  }

  return (
    <View className="flex-1 bg-white">
      {/* Catalog shortcut */}
      <View className="px-4 pt-4">
        <TouchableOpacity
          onPress={() => setShowCatalog(true)}
          className="flex-row items-center justify-center bg-blue-50 border border-blue-200 rounded-2xl py-3 gap-2"
        >
          <Text className="text-blue-600 font-semibold text-sm">Search Global Catalog</Text>
          <Text className="text-blue-400 text-xs">(pre-fill from community library)</Text>
        </TouchableOpacity>
      </View>

      <MedicationForm
        initial={prefill}
        onSubmit={handleSubmit}
        submitLabel="Add Medication"
        loading={loading}
      />

      <GlobalCatalogSearch
        visible={showCatalog}
        onClose={() => setShowCatalog(false)}
        onImport={handleImport}
      />
    </View>
  );
}
