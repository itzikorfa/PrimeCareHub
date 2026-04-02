import { View, Text, TouchableOpacity } from 'react-native';
import { Link, Redirect } from 'expo-router';
import { useAuth } from '../store/auth.store';

export default function LandingPage() {
  const { accessToken, isLoading } = useAuth();

  if (!isLoading && accessToken) return <Redirect href="/(app)/medications" />;

  return (
    <View className="flex-1 bg-white px-6">
      {/* Hero */}
      <View className="flex-1 items-center justify-center">
        <Text className="text-5xl font-bold text-blue-600 mb-2">PrimeCareHub</Text>
        <Text className="text-lg text-gray-500 text-center mb-10">
          Never miss a dose.{'\n'}Smart medication scheduling with pill visuals.
        </Text>

        {/* Feature highlights */}
        <View className="w-full mb-10 gap-3">
          {[
            { icon: '💊', text: 'Visual pill tracker — see exactly what to take' },
            { icon: '⏰', text: 'Flexible schedules — times, intervals, days' },
            { icon: '🌐', text: 'Works on iPhone, Android, and web' },
          ].map(({ icon, text }) => (
            <View key={text} className="flex-row items-center gap-3">
              <Text className="text-2xl">{icon}</Text>
              <Text className="text-gray-600 flex-1">{text}</Text>
            </View>
          ))}
        </View>

        <Link href="/(auth)/signup" asChild>
          <TouchableOpacity className="w-full bg-blue-600 rounded-2xl py-4 mb-3 items-center">
            <Text className="text-white font-semibold text-base">Get Started — Sign Up Free</Text>
          </TouchableOpacity>
        </Link>

        <Link href="/(auth)/login" asChild>
          <TouchableOpacity className="w-full border-2 border-blue-600 rounded-2xl py-4 items-center">
            <Text className="text-blue-600 font-semibold text-base">Log In</Text>
          </TouchableOpacity>
        </Link>
      </View>
    </View>
  );
}
