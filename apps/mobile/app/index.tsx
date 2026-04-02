import { View, Text, TouchableOpacity } from 'react-native';
import { Link } from 'expo-router';

// Placeholder landing page — replaced with full design in Phase 10 (T070)
export default function LandingPage() {
  return (
    <View className="flex-1 items-center justify-center bg-white px-6">
      <Text className="text-4xl font-bold text-primary-600 mb-2">PrimeCareHub</Text>
      <Text className="text-lg text-gray-500 mb-8 text-center">
        Never miss a dose. Smart medication scheduling.
      </Text>

      <Link href="/(auth)/signup" asChild>
        <TouchableOpacity className="w-full bg-primary-600 rounded-xl py-4 mb-3 items-center">
          <Text className="text-white font-semibold text-base">Get Started — Sign Up Free</Text>
        </TouchableOpacity>
      </Link>

      <Link href="/(auth)/login" asChild>
        <TouchableOpacity className="w-full border border-primary-600 rounded-xl py-4 items-center">
          <Text className="text-primary-600 font-semibold text-base">Log In</Text>
        </TouchableOpacity>
      </Link>
    </View>
  );
}
