import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ActivityIndicator,
  KeyboardAvoidingView, Platform, ScrollView, StyleSheet,
} from 'react-native';
import { Link, useRouter } from 'expo-router';
import { apiFetch } from '../../services/api';
import { useAuth } from '../../store/auth.store';

const C = { bg: '#080d1a', card: '#0f1829', border: '#1a2740', white: '#f0f4ff', muted: '#6b7fa8', blue: '#3b7cff', red: '#ff6b6b' };

export default function LoginScreen() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    setError('');
    setLoading(true);
    try {
      const data = await apiFetch<{ accessToken: string; refreshToken: string }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      await login(data.accessToken, data.refreshToken);
      router.replace('/(app)/medications');
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView style={s.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={s.scroll}>
        <View style={s.logo}>
          <View style={s.logoDot} />
          <Text style={s.logoText}>PrimeCareHub</Text>
        </View>

        <Text style={s.title}>Welcome back</Text>
        <Text style={s.subtitle}>Log in to your account</Text>

        {!!error && (
          <View style={s.errorBox}>
            <Text style={s.errorText}>{error}</Text>
          </View>
        )}

        <Text style={s.label}>Email</Text>
        <TextInput
          style={s.input}
          placeholder="you@example.com"
          placeholderTextColor={C.muted}
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
          keyboardAppearance="dark"
        />

        <Text style={s.label}>Password</Text>
        <TextInput
          style={s.input}
          placeholder="••••••••"
          placeholderTextColor={C.muted}
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          keyboardAppearance="dark"
        />

        <Link href="/(auth)/reset-password" asChild>
          <TouchableOpacity style={s.forgotWrap}>
            <Text style={s.forgotText}>Forgot password?</Text>
          </TouchableOpacity>
        </Link>

        <TouchableOpacity style={s.btn} onPress={handleLogin} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={s.btnText}>Log In</Text>}
        </TouchableOpacity>

        <View style={s.footer}>
          <Text style={s.footerMuted}>Don't have an account? </Text>
          <Link href="/(auth)/signup">
            <Text style={s.footerLink}>Sign up</Text>
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  scroll: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 28, paddingVertical: 48 },
  logo: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 40 },
  logoDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: C.blue },
  logoText: { fontSize: 17, fontWeight: '700', color: C.white },
  title: { fontSize: 32, fontWeight: '800', color: C.white, letterSpacing: -0.8, marginBottom: 6 },
  subtitle: { fontSize: 15, color: C.muted, marginBottom: 28 },
  errorBox: {
    backgroundColor: C.red + '22',
    borderWidth: 1,
    borderColor: C.red + '44',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 20,
  },
  errorText: { color: C.red, fontSize: 13 },
  label: { fontSize: 13, fontWeight: '600', color: C.muted, letterSpacing: 0.3, marginBottom: 8, textTransform: 'uppercase' },
  input: {
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 16,
    fontSize: 16,
    color: C.white,
    marginBottom: 20,
  },
  forgotWrap: { alignSelf: 'flex-end', marginBottom: 28, marginTop: -8 },
  forgotText: { color: C.blue, fontSize: 13, fontWeight: '500' },
  btn: {
    backgroundColor: C.blue,
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: C.blue,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.45,
    shadowRadius: 20,
  },
  btnText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  footer: { flexDirection: 'row', justifyContent: 'center' },
  footerMuted: { fontSize: 14, color: C.muted },
  footerLink: { fontSize: 14, color: C.blue, fontWeight: '600' },
});
