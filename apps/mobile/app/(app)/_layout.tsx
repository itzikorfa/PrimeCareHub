import { Tabs, Redirect } from 'expo-router';
import { ActivityIndicator, View, Text } from 'react-native';
import { useAuth } from '../../store/auth.store';
import { useEffect } from 'react';
import { initApiStore } from '../../services/api';

function TabIcon({ label, active }: { label: string; active: boolean }) {
  const icons: Record<string, string> = {
    Medications: '💊',
    Reminders: '🔔',
    Profile: '👤',
  };
  return (
    <Text style={{ fontSize: 20, opacity: active ? 1 : 0.45 }}>{icons[label] ?? label[0]}</Text>
  );
}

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
        options={{
          title: 'Medications',
          tabBarLabel: 'Medications',
          tabBarIcon: ({ focused }) => <TabIcon label="Medications" active={focused} />,
        }}
      />
      <Tabs.Screen
        name="reminders"
        options={{
          title: 'Reminders',
          tabBarLabel: 'Reminders',
          tabBarIcon: ({ focused }) => <TabIcon label="Reminders" active={focused} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarLabel: 'Profile',
          tabBarIcon: ({ focused }) => <TabIcon label="Profile" active={focused} />,
        }}
      />
    </Tabs>
  );
}
