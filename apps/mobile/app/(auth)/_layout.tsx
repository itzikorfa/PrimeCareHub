import { Stack, Redirect } from 'expo-router';
import { useAuth } from '../../store/auth.store';

export default function AuthLayout() {
  const { accessToken, isLoading } = useAuth();
  if (!isLoading && accessToken) return <Redirect href="/(app)/medications" />;

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: '#2563eb' },
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: '600' },
      }}
    />
  );
}
