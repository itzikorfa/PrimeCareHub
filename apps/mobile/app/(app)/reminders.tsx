import { View, Text, FlatList, ActivityIndicator, RefreshControl } from 'react-native';
import { useState } from 'react';
import { useReminders } from '../../hooks/useReminders';
import { PillIcon } from '../../components/PillIcon';

export default function RemindersScreen() {
  const { data, loading, error, refresh } = useReminders();
  const [refreshing, setRefreshing] = useState(false);

  async function handleRefresh() {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  }

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  if (error) {
    return (
      <View className="flex-1 items-center justify-center bg-white px-6">
        <Text className="text-red-500 text-center">{error}</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-white">
      <View className="px-4 pt-6 pb-3 border-b border-gray-100">
        <Text className="text-2xl font-bold text-gray-900">Upcoming Reminders</Text>
        <Text className="text-gray-500 text-sm mt-1">Next 48 hours</Text>
      </View>

      <FlatList
        data={data}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
        contentContainerStyle={data.length === 0 ? { flex: 1 } : { paddingBottom: 20 }}
        ListEmptyComponent={
          <View className="flex-1 items-center justify-center py-20 px-6">
            <Text className="text-5xl mb-4">🔔</Text>
            <Text className="text-gray-500 text-base text-center">
              No upcoming reminders in the next 48 hours.
            </Text>
            <Text className="text-gray-400 text-sm text-center mt-2">
              Add a schedule to a medication to see reminders here.
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const scheduledAt = new Date(item.scheduledAt);
          const timeStr = scheduledAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          const dateStr = scheduledAt.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });

          return (
            <View className="mx-4 mt-4 bg-blue-50 border border-blue-100 rounded-2xl p-4 flex-row items-center gap-4">
              <PillIcon spec={item.iconSpecSnapshot} size="md" />
              <View className="flex-1">
                <Text className="text-gray-900 font-semibold text-base">{item.medicationName}</Text>
                <Text className="text-gray-600 text-sm mt-0.5">{item.dosageSummary}</Text>
                <View className="flex-row items-center mt-1.5">
                  <View className="bg-blue-100 rounded-lg px-2 py-0.5 mr-2">
                    <Text className="text-blue-700 text-xs font-semibold">{timeStr}</Text>
                  </View>
                  <Text className="text-gray-400 text-xs">{dateStr}</Text>
                </View>
              </View>
            </View>
          );
        }}
      />
    </View>
  );
}
