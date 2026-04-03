import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { useState } from 'react';
import { useRouter, Stack } from 'expo-router';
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
    <View style={s.root}>
      <Stack.Screen options={{ title: 'Add Medication' }} />
      {/* Catalog shortcut */}
      <View style={s.catalogRow}>
        <TouchableOpacity onPress={() => setShowCatalog(true)} style={s.catalogBtn}>
          <Text style={s.catalogBtnText}>Search Global Catalog</Text>
          <Text style={s.catalogBtnSub}>(pre-fill from community library)</Text>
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

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#080d1a' },
  catalogRow: { paddingHorizontal: 16, paddingTop: 16 },
  catalogBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1e3a6e',
    borderWidth: 1,
    borderColor: '#3b7cff44',
    borderRadius: 16,
    paddingVertical: 12,
    gap: 8,
  },
  catalogBtnText: { color: '#3b7cff', fontWeight: '600', fontSize: 14 },
  catalogBtnSub: { color: '#6b7fa8', fontSize: 12 },
});
