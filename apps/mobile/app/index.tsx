import { View, Text, TouchableOpacity, ScrollView, Platform } from 'react-native';
import { Link, Redirect } from 'expo-router';
import { useAuth } from '../store/auth.store';

// Simple pill mock visuals using colored shapes
function PillMock({ color, shape }: { color: string; shape: 'round' | 'capsule' | 'oval' }) {
  const base = 'items-center justify-center';
  if (shape === 'round')
    return <View className={`${base} rounded-full bg-white`} style={{ width: 32, height: 32, backgroundColor: color }} />;
  if (shape === 'capsule')
    return <View className={`${base} rounded-full bg-white`} style={{ width: 56, height: 28, backgroundColor: color }} />;
  return <View className={`${base} rounded-xl bg-white`} style={{ width: 44, height: 28, backgroundColor: color }} />;
}

function HeroPills() {
  return (
    <View className="flex-row items-center justify-center gap-4 my-6">
      <PillMock color="#ef4444" shape="round" />
      <PillMock color="#3b82f6" shape="capsule" />
      <PillMock color="#a78bfa" shape="round" />
      <PillMock color="#f59e0b" shape="oval" />
      <PillMock color="#10b981" shape="capsule" />
    </View>
  );
}

const FEATURES = [
  {
    icon: '💊',
    title: 'Visual Pill Tracker',
    desc: 'See exactly what each medication looks like with colour, shape, and dose count visuals.',
  },
  {
    icon: '⏰',
    title: 'Flexible Scheduling',
    desc: 'Set specific times, repeating intervals, or day-of-week schedules per medication.',
  },
  {
    icon: '🔔',
    title: 'Smart Reminders',
    desc: 'Get upcoming reminder lists with food constraints — with or without food, before sleep, and more.',
  },
  {
    icon: '🌍',
    title: 'Works Everywhere',
    desc: 'One app for iPhone, Android, and web browser. Your data syncs across all devices.',
  },
  {
    icon: '🏥',
    title: 'Community Catalog',
    desc: 'Discover medications others have shared. Import with one tap and personalise the details.',
  },
  {
    icon: '🔒',
    title: 'Private by Default',
    desc: 'Your medications are private unless you choose to share them with the community.',
  },
];

const STEPS = [
  { n: '1', title: 'Add your medications', desc: 'Enter name, type, colour, shape, dose — we draw the visual for you.' },
  { n: '2', title: 'Set a schedule', desc: 'Pick times, intervals, or specific days of the week.' },
  { n: '3', title: 'Get reminded', desc: 'Check your upcoming reminders anytime and see exactly what to take.' },
];

export default function LandingPage() {
  const { accessToken, isLoading } = useAuth();
  if (!isLoading && accessToken) return <Redirect href="/(app)/medications" />;

  const maxWidth = Platform.OS === 'web' ? 680 : undefined;

  return (
    <ScrollView className="flex-1 bg-white" contentContainerClassName="items-center">
      <View style={{ width: '100%', maxWidth, alignSelf: 'center' }}>

        {/* ── Header ─────────────────────────────────────────── */}
        <View className="flex-row items-center justify-between px-6 pt-14 pb-4">
          <Text className="text-xl font-bold text-blue-600">PrimeCareHub</Text>
          <Link href="/(auth)/login" asChild>
            <TouchableOpacity className="border border-blue-600 rounded-xl px-4 py-2">
              <Text className="text-blue-600 font-medium text-sm">Log In</Text>
            </TouchableOpacity>
          </Link>
        </View>

        {/* ── Hero ───────────────────────────────────────────── */}
        <View className="bg-blue-600 mx-4 rounded-3xl px-8 pt-10 pb-8 items-center">
          <View className="bg-blue-500 rounded-2xl px-4 py-1 mb-4 self-start">
            <Text className="text-blue-100 text-xs font-semibold tracking-widest uppercase">
              Free to use
            </Text>
          </View>
          <Text className="text-white text-4xl font-bold text-center leading-tight mb-3">
            Never Miss{'\n'}a Dose Again
          </Text>
          <Text className="text-blue-100 text-base text-center mb-2">
            Smart medication scheduling with beautiful pill visuals — for iPhone, Android, and web.
          </Text>

          <HeroPills />

          <Link href="/(auth)/signup" asChild>
            <TouchableOpacity className="w-full bg-white rounded-2xl py-4 items-center mb-3">
              <Text className="text-blue-600 font-bold text-base">Get Started Free →</Text>
            </TouchableOpacity>
          </Link>
          <Text className="text-blue-200 text-xs">No credit card required</Text>
        </View>

        {/* ── Stats bar ──────────────────────────────────────── */}
        <View className="flex-row justify-around px-4 py-6 border-b border-gray-100">
          {[
            { value: '100%', label: 'Free' },
            { value: '3', label: 'Platforms' },
            { value: '∞', label: 'Medications' },
          ].map(({ value, label }) => (
            <View key={label} className="items-center">
              <Text className="text-2xl font-bold text-blue-600">{value}</Text>
              <Text className="text-xs text-gray-500 mt-0.5">{label}</Text>
            </View>
          ))}
        </View>

        {/* ── Features ───────────────────────────────────────── */}
        <View className="px-4 pt-8 pb-4">
          <Text className="text-2xl font-bold text-gray-900 text-center mb-1">
            Everything you need
          </Text>
          <Text className="text-gray-500 text-sm text-center mb-6">
            Built for patients who take multiple medications daily.
          </Text>

          <View className="flex-row flex-wrap gap-3">
            {FEATURES.map(({ icon, title, desc }) => (
              <View
                key={title}
                className="bg-gray-50 border border-gray-100 rounded-2xl p-4"
                style={{ width: Platform.OS === 'web' ? '47%' : '100%' }}
              >
                <Text className="text-3xl mb-2">{icon}</Text>
                <Text className="text-gray-900 font-semibold text-sm mb-1">{title}</Text>
                <Text className="text-gray-500 text-xs leading-relaxed">{desc}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* ── How it works ───────────────────────────────────── */}
        <View className="bg-blue-50 mx-4 rounded-3xl px-6 py-8 mt-4">
          <Text className="text-2xl font-bold text-gray-900 text-center mb-6">
            How it works
          </Text>
          {STEPS.map(({ n, title, desc }) => (
            <View key={n} className="flex-row gap-4 mb-5">
              <View className="w-9 h-9 rounded-full bg-blue-600 items-center justify-center shrink-0">
                <Text className="text-white font-bold text-sm">{n}</Text>
              </View>
              <View className="flex-1">
                <Text className="text-gray-900 font-semibold text-sm mb-0.5">{title}</Text>
                <Text className="text-gray-500 text-xs leading-relaxed">{desc}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* ── CTA ────────────────────────────────────────────── */}
        <View className="px-4 py-10 items-center">
          <Text className="text-2xl font-bold text-gray-900 text-center mb-2">
            Start tracking today
          </Text>
          <Text className="text-gray-500 text-sm text-center mb-6">
            Free forever. No ads. No subscription.
          </Text>
          <Link href="/(auth)/signup" asChild>
            <TouchableOpacity className="w-full bg-blue-600 rounded-2xl py-4 items-center mb-3">
              <Text className="text-white font-bold text-base">Create Free Account</Text>
            </TouchableOpacity>
          </Link>
          <Link href="/(auth)/login" asChild>
            <TouchableOpacity className="w-full border-2 border-gray-200 rounded-2xl py-4 items-center">
              <Text className="text-gray-600 font-semibold text-base">I already have an account</Text>
            </TouchableOpacity>
          </Link>
        </View>

        {/* ── Footer ─────────────────────────────────────────── */}
        <View className="border-t border-gray-100 px-6 py-8 items-center">
          <Text className="text-blue-600 font-bold mb-1">PrimeCareHub</Text>
          <Text className="text-gray-400 text-xs text-center">
            Your medications, your privacy.{'\n'}Data stays on your account.
          </Text>
        </View>

      </View>
    </ScrollView>
  );
}
