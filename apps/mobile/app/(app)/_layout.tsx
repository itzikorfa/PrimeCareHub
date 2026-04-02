import { Tabs } from 'expo-router';

// Placeholder layout — auth guard and tabs added in Phase 3 (T035)
export default function AppLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#2563eb',
        headerStyle: { backgroundColor: '#2563eb' },
        headerTintColor: '#fff',
      }}
    >
      <Tabs.Screen name="medications/index" options={{ title: 'Medications' }} />
      <Tabs.Screen name="reminders" options={{ title: 'Reminders' }} />
    </Tabs>
  );
}
