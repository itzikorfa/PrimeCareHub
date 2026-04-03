import { View, Text, TouchableOpacity, Switch, Alert, ActivityIndicator, ScrollView } from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { useAuth } from '../../store/auth.store';
import { apiFetch } from '../../services/api';

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [emailNotifications, setEmailNotifications] = useState(
    user?.emailNotifications ?? true,
  );
  const [updating, setUpdating] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleToggleNotifications(value: boolean) {
    setEmailNotifications(value);
    setUpdating(true);
    try {
      await apiFetch('/users/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ emailNotifications: value }),
      });
    } catch {
      setEmailNotifications(!value); // revert on error
    } finally {
      setUpdating(false);
    }
  }

  async function handleLogout() {
    Alert.alert('Log Out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: async () => {
          setLoggingOut(true);
          try {
            await apiFetch('/auth/logout', { method: 'POST' }).catch(() => {});
            await logout();
            router.replace('/(auth)/login');
          } finally {
            setLoggingOut(false);
          }
        },
      },
    ]);
  }

  function Row({ label, value }: { label: string; value: string }) {
    return (
      <View className="flex-row justify-between py-3 border-b border-gray-50">
        <Text className="text-gray-500 text-sm">{label}</Text>
        <Text className="text-gray-900 text-sm font-medium">{value}</Text>
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 bg-white">
      {/* Avatar */}
      <View className="items-center py-10 bg-blue-50">
        <View className="w-20 h-20 rounded-full bg-blue-600 items-center justify-center">
          <Text className="text-white text-3xl font-bold">
            {user?.email?.[0]?.toUpperCase() ?? '?'}
          </Text>
        </View>
        <Text className="text-gray-900 font-bold text-lg mt-3">{user?.email ?? '—'}</Text>
        {user?.role === 'admin' && (
          <View className="bg-purple-100 rounded-full px-3 py-1 mt-2">
            <Text className="text-purple-700 text-xs font-semibold">Admin</Text>
          </View>
        )}
      </View>

      {/* Profile details */}
      <View className="px-4 mt-4">
        <Row label="Timezone" value={user?.timezone ?? 'UTC'} />
        <Row label="Language" value={user?.language ?? 'en'} />
      </View>

      {/* Notification toggle */}
      <View className="mx-4 mt-4 bg-gray-50 border border-gray-100 rounded-2xl px-4 py-4">
        <View className="flex-row items-center justify-between">
          <View className="flex-1 mr-4">
            <Text className="text-gray-900 font-medium text-sm">Email notifications</Text>
            <Text className="text-gray-400 text-xs mt-0.5">Receive reminder emails</Text>
          </View>
          {updating ? (
            <ActivityIndicator size="small" color="#2563eb" />
          ) : (
            <Switch
              value={emailNotifications}
              onValueChange={handleToggleNotifications}
              trackColor={{ true: '#2563eb' }}
            />
          )}
        </View>
      </View>

      {/* Admin panel link */}
      {user?.role === 'admin' && (
        <View className="px-4 mt-4">
          <TouchableOpacity
            onPress={() => router.push('/admin/approvals')}
            className="bg-purple-50 border border-purple-200 rounded-2xl py-4 items-center"
          >
            <Text className="text-purple-700 font-semibold">Admin: Pending Approvals</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Logout */}
      <View className="px-4 mt-4 mb-10">
        <TouchableOpacity
          onPress={handleLogout}
          disabled={loggingOut}
          className="border border-red-200 rounded-2xl py-4 items-center"
        >
          <Text className="text-red-500 font-semibold">
            {loggingOut ? 'Logging out…' : 'Log Out'}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
