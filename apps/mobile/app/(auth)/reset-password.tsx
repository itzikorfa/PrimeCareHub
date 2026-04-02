import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Link } from 'expo-router';
import { apiFetch } from '../../services/api';

export default function ResetPasswordScreen() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit() {
    setError('');
    setLoading(true);
    try {
      await apiFetch('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      setSent(true);
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-white"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View className="flex-1 justify-center px-6 py-10">
        <Text className="text-3xl font-bold text-gray-900 mb-1">Forgot password?</Text>
        <Text className="text-gray-500 mb-8">
          Enter your email and we'll send you a reset link.
        </Text>

        {sent ? (
          <View className="bg-green-50 border border-green-200 rounded-xl px-4 py-6 items-center">
            <Text className="text-green-700 font-semibold text-base mb-1">Check your email</Text>
            <Text className="text-green-600 text-sm text-center">
              If an account exists for {email}, you'll receive a password reset link shortly.
            </Text>
          </View>
        ) : (
          <>
            {error ? (
              <View className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 mb-4">
                <Text className="text-red-600 text-sm">{error}</Text>
              </View>
            ) : null}

            <Text className="text-sm font-medium text-gray-700 mb-1">Email</Text>
            <TextInput
              className="border border-gray-300 rounded-xl px-4 py-3 mb-6 text-gray-900"
              placeholder="you@example.com"
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
            />

            <TouchableOpacity
              className="bg-blue-600 rounded-2xl py-4 items-center mb-4"
              onPress={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text className="text-white font-semibold text-base">Send Reset Link</Text>
              )}
            </TouchableOpacity>
          </>
        )}

        <Link href="/(auth)/login" asChild>
          <TouchableOpacity className="items-center mt-4">
            <Text className="text-blue-600">Back to Log In</Text>
          </TouchableOpacity>
        </Link>
      </View>
    </KeyboardAvoidingView>
  );
}
