import { View, Text, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useMedicationList } from '../../../hooks/useMedications';
import { PillIcon } from '../../../components/PillIcon';
import type { Medication } from '@primecarehuib/shared';

function MedicationRow({ med, onPress }: { med: Medication; onPress: () => void }) {
  const TYPE_COLORS: Record<string, string> = {
    pill: 'bg-blue-100 text-blue-700',
    injection: 'bg-purple-100 text-purple-700',
    liquid: 'bg-teal-100 text-teal-700',
    other: 'bg-gray-100 text-gray-700',
  };
  const badge = TYPE_COLORS[med.type] ?? TYPE_COLORS.other;
  const [bg, fg] = badge.split(' ');

  return (
    <TouchableOpacity
      onPress={onPress}
      className="flex-row items-center px-4 py-3 border-b border-gray-50"
    >
      <View className="mr-3">
        <PillIcon spec={med.iconSpec} size="sm" />
      </View>
      <View className="flex-1">
        <Text className="text-gray-900 font-medium text-base">{med.name}</Text>
        <Text className="text-gray-400 text-xs mt-0.5">
          {med.unitsPerDose} unit{med.unitsPerDose !== 1 ? 's' : ''} · {med.sizeLabel}
        </Text>
      </View>
      <View className={`${bg} rounded-full px-2 py-0.5`}>
        <Text className={`${fg} text-xs font-medium capitalize`}>{med.type}</Text>
      </View>
    </TouchableOpacity>
  );
}

export default function MedicationsScreen() {
  const router = useRouter();
  const { data, loading, error, refresh } = useMedicationList();

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-white">
      {error && (
        <View className="bg-red-50 px-4 py-3">
          <Text className="text-red-600 text-sm">{error}</Text>
        </View>
      )}

      <FlatList
        data={data}
        keyExtractor={(m) => m.id}
        renderItem={({ item }) =>
          <MedicationRow med={item} onPress={() => router.push(`/(app)/medications/${item.id}`)} />
        }
        onRefresh={refresh}
        refreshing={loading}
        ListEmptyComponent={
          <View className="flex-1 items-center justify-center pt-24 px-8">
            <Text className="text-5xl mb-4">💊</Text>
            <Text className="text-gray-900 font-semibold text-lg text-center mb-2">
              No medications yet
            </Text>
            <Text className="text-gray-400 text-sm text-center">
              Tap the + button below to add your first medication.
            </Text>
          </View>
        }
      />

      {/* FAB */}
      <TouchableOpacity
        onPress={() => router.push('/(app)/medications/new')}
        className="absolute bottom-8 right-6 w-14 h-14 bg-blue-600 rounded-full items-center justify-center shadow-lg"
        style={{ elevation: 6 }}
      >
        <Text className="text-white text-3xl leading-none">+</Text>
      </TouchableOpacity>
    </View>
  );
}
