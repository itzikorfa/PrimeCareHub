import { Tabs, Redirect } from 'expo-router';
import { ActivityIndicator, View, Text } from 'react-native';
import { useAuth } from '../../store/auth.store';
import { useEffect } from 'react';
import { initApiStore } from '../../services/api';

function TabIcon({ label, active }: { label: string; active: boolean }) {
  const icons: Record<string, string> = {
    Medications: '💊',
    Today: '🕐',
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
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#080d1a' }}>
        <ActivityIndicator size="large" color="#3b7cff" />
      </View>
    );
  }

  if (!accessToken) return <Redirect href="/(auth)/login" />;

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#3b7cff',
        tabBarInactiveTintColor: '#3a4a66',
        tabBarStyle: {
          backgroundColor: '#0a0f1e',
          borderTopColor: '#1a2740',
          borderTopWidth: 1,
          paddingBottom: 4,
          height: 60,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600', marginTop: 2 },
        headerStyle: { backgroundColor: '#080d1a' },
        headerTintColor: '#f0f4ff',
        headerTitleStyle: { fontWeight: '700', letterSpacing: -0.3 },
        headerShadowVisible: false,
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
          title: "Today's Pills",
          tabBarLabel: 'Today',
          tabBarIcon: ({ focused }) => <TabIcon label="Today" active={focused} />,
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
