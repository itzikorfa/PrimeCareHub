import { View, Text, TouchableOpacity, Alert, ScrollView, ActivityIndicator, Switch } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMedication, useDeleteMedication } from '../../../../hooks/useMedications';
import { PillIcon } from '../../../../components/PillIcon';
import { apiFetch } from '../../../../services/api';
import { useState } from 'react';

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row justify-between py-3 border-b border-gray-50">
      <Text className="text-gray-500 text-sm">{label}</Text>
      <Text className="text-gray-900 text-sm font-medium capitalize">{value}</Text>
    </View>
  );
}

export default function MedicationDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { data: med, loading, error, refresh } = useMedication(id);
  const { remove, loading: deleting } = useDeleteMedication();
  const [submitting, setSubmitting] = useState(false);

  if (loading) {
    return <View className="flex-1 items-center justify-center bg-white"><ActivityIndicator size="large" color="#2563eb" /></View>;
  }
  if (error || !med) {
    return <View className="flex-1 items-center justify-center bg-white"><Text className="text-red-500">{error ?? 'Not found'}</Text></View>;
  }

  function confirmDelete() {
    Alert.alert('Delete medication', `Delete "${med!.name}"? This also removes all its schedules and reminders.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          await remove(id);
          router.replace('/(app)/medications');
        },
      },
    ]);
  }

  async function toggleGlobal(on: boolean) {
    setSubmitting(true);
    try {
      if (on) await apiFetch(`/medications/${id}/submit-global`, { method: 'POST' });
      else await apiFetch(`/medications/${id}/withdraw-global`, { method: 'DELETE' });
      await refresh();
    } finally {
      setSubmitting(false);
    }
  }

  const STATUS_BADGE: Record<string, { bg: string; fg: string; label: string }> = {
    pending:  { bg: 'bg-yellow-100', fg: 'text-yellow-700', label: 'Pending approval' },
    approved: { bg: 'bg-green-100',  fg: 'text-green-700',  label: 'In global catalog' },
    private:  { bg: 'bg-gray-100',   fg: 'text-gray-500',   label: 'Private' },
  };
  const badge = STATUS_BADGE[med.globalStatus] ?? STATUS_BADGE.private;

  return (
    <ScrollView className="flex-1 bg-white">
      {/* Hero */}
      <View className="bg-blue-50 items-center py-10">
        <PillIcon spec={med.iconSpec} size="lg" />
        <Text className="text-2xl font-bold text-gray-900 mt-4">{med.name}</Text>
        <View className={`${badge.bg} rounded-full px-3 py-1 mt-2`}>
          <Text className={`${badge.fg} text-xs font-medium`}>{badge.label}</Text>
        </View>
      </View>

      {/* Details */}
      <View className="px-4 mt-4">
        <InfoRow label="Type" value={med.type} />
        {med.shape && <InfoRow label="Shape" value={med.shape} />}
        <InfoRow label="Color" value={med.color} />
        <InfoRow label="Size" value={med.sizeLabel} />
        <InfoRow label="Units per dose" value={String(med.unitsPerDose)} />
        {med.constraints?.length > 0 && (
          <InfoRow label="Constraints" value={(med.constraints as string[]).join(', ').replace(/_/g, ' ')} />
        )}
        {med.noEatHoursAfter && (
          <InfoRow label="No eating after" value={`${med.noEatHoursAfter} hours`} />
        )}
        {med.notes && <InfoRow label="Notes" value={med.notes} />}
      </View>

      {/* Schedules placeholder */}
      <View className="px-4 mt-6 mb-2">
        <Text className="text-gray-900 font-semibold text-base mb-2">Schedules</Text>
        <Text className="text-gray-400 text-sm">No schedules yet — add one in Phase 8.</Text>
      </View>

      {/* Share with community */}
      <View className="mx-4 mt-4 bg-gray-50 border border-gray-100 rounded-2xl px-4 py-4">
        <View className="flex-row items-center justify-between">
          <View className="flex-1 mr-4">
            <Text className="text-gray-900 font-medium text-sm">Share with community</Text>
            <Text className="text-gray-400 text-xs mt-0.5">
              Submit for admin review to appear in the global catalog.
            </Text>
          </View>
          <Switch
            value={med.globalStatus !== 'private'}
            onValueChange={toggleGlobal}
            disabled={submitting || med.globalStatus === 'approved'}
            trackColor={{ true: '#2563eb' }}
          />
        </View>
      </View>

      {/* Actions */}
      <View className="px-4 mt-6 mb-10 gap-3">
        <TouchableOpacity
          onPress={() => router.push(`/(app)/medications/${id}/edit`)}
          className="bg-blue-600 rounded-2xl py-4 items-center"
        >
          <Text className="text-white font-semibold">Edit Medication</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={confirmDelete}
          disabled={deleting}
          className="border border-red-200 rounded-2xl py-4 items-center"
        >
          <Text className="text-red-500 font-semibold">
            {deleting ? 'Deleting…' : 'Delete Medication'}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
