import { Tabs, Redirect } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { useAuth } from '../../store/auth.store';
import { useEffect } from 'react';
import { initApiStore } from '../../services/api';

export default function AppLayout() {
  const { accessToken, isLoading, setAccessToken } = useAuth();

  useEffect(() => {
    initApiStore(accessToken, setAccessToken);
  }, [accessToken, setAccessToken]);

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  if (!accessToken) return <Redirect href="/(auth)/login" />;

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#2563eb',
        tabBarInactiveTintColor: '#9ca3af',
        headerStyle: { backgroundColor: '#2563eb' },
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: '600' },
      }}
    >
      <Tabs.Screen
        name="medications/index"
        options={{ title: 'Medications', tabBarLabel: 'Medications' }}
      />
      <Tabs.Screen
        name="reminders"
        options={{ title: 'Reminders', tabBarLabel: 'Reminders' }}
      />
    </Tabs>
  );
}
